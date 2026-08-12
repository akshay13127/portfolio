import requests
from django.conf import settings
from django.contrib.auth.models import User
from django.shortcuts import redirect
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken


def _make_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {'access': str(refresh.access_token), 'refresh': str(refresh)}


# ── Step 1: send browser to GitHub ───────────────────────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def github_login(request):
    callback = request.build_absolute_uri('/auth/github/callback/')
    url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={settings.GITHUB_CLIENT_ID}"
        f"&redirect_uri={callback}"
        f"&scope=user:email"
    )
    return redirect(url)


# ── Step 2: GitHub redirects back here with ?code= ───────────────────────────
@api_view(['GET'])
@permission_classes([AllowAny])
def github_callback(request):
    code  = request.GET.get('code')
    front = settings.FRONTEND_URL

    if not code:
        return redirect(f"{front}?auth_error=no_code")

    # Exchange code → GitHub access token
    resp = requests.post(
        'https://github.com/login/oauth/access_token',
        data={
            'client_id':     settings.GITHUB_CLIENT_ID,
            'client_secret': settings.GITHUB_CLIENT_SECRET,
            'code':          code,
        },
        headers={'Accept': 'application/json'},
        timeout=10,
    )
    token_data   = resp.json()
    github_token = token_data.get('access_token')

    if not github_token:
        return redirect(f"{front}?auth_error=token_exchange_failed")

    # Fetch GitHub user profile
    user_resp    = requests.get(
        'https://api.github.com/user',
        headers={'Authorization': f'token {github_token}', 'Accept': 'application/json'},
        timeout=10,
    )
    gh_user      = user_resp.json()
    gh_username  = gh_user.get('login', '')

    # ── Owner-only guard ──────────────────────────────────────────────────────
    owner = settings.OWNER_GITHUB_USERNAME
    if owner and gh_username.lower() != owner.lower():
        return redirect(f"{front}?auth_error=unauthorized")

    # Get or create the Django user
    email = gh_user.get('email') or f"{gh_username}@users.noreply.github.com"
    full_name = (gh_user.get('name') or gh_username).split()

    user, created = User.objects.get_or_create(
        username=gh_username,
        defaults={
            'email':      email,
            'first_name': full_name[0] if full_name else gh_username,
            'last_name':  full_name[-1] if len(full_name) > 1 else '',
            'is_staff':   True,
        },
    )
    if not created:
        # Keep email up-to-date
        if user.email != email:
            user.email = email
            user.save(update_fields=['email'])

    tokens = _make_tokens(user)

    # Redirect to React with tokens in query string
    # React's /auth/callback page reads these and stores them in localStorage
    return redirect(
        f"{front}/auth/callback"
        f"?access={tokens['access']}"
        f"&refresh={tokens['refresh']}"
        f"&username={user.username}"
    )


# ── /auth/me/ — returns current user info ────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    user  = request.user
    owner = settings.OWNER_GITHUB_USERNAME
    return Response({
        'id':       user.id,
        'username': user.username,
        'name':     user.get_full_name() or user.username,
        'email':    user.email,
        'is_owner': (owner and user.username.lower() == owner.lower()) or (not owner and user.is_staff),
    })


# ── /auth/refresh/ — issue new access token from refresh token ───────────────
@api_view(['POST'])
@permission_classes([AllowAny])
def token_refresh(request):
    from rest_framework_simplejwt.serializers import TokenRefreshSerializer
    s = TokenRefreshSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    return Response(s.validated_data)
