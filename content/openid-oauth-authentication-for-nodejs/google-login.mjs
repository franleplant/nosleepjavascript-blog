import { randomBytes } from 'node:crypto'
import express from 'express'
import session from 'express-session'
import * as oidc from 'openid-client'

const origin = 'http://127.0.0.1:3000'
const redirect = new URL('/auth/callback', origin)
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env
if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  throw new Error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in the environment')
}

const config = await oidc.discovery(
  new URL('https://accounts.google.com'),
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET
)

const app = express()
app.use((req, res, next) => {
  if (req.get('host') !== redirect.host) return res.sendStatus(400)
  res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
  next()
})

// Local demo only. The default session store and this key last one process.
app.use(session({
  name: 'demo.sid',
  secret: randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 15 * 60 * 1000 }
}))

app.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/private')
  res.send('<a href="/auth/login">Sign in with Google</a>')
})

app.get('/auth/login', async (req, res) => {
  const verifier = oidc.randomPKCECodeVerifier()
  const state = oidc.randomState()
  const nonce = oidc.randomNonce()
  const challenge = await oidc.calculatePKCECodeChallenge(verifier)
  req.session.login = { state, nonce, verifier, started: Date.now() }
  const url = oidc.buildAuthorizationUrl(config, {
    redirect_uri: redirect.href,
    scope: 'openid',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
    nonce
  })
  res.redirect(url.href)
})

app.get('/auth/callback', async (req, res, next) => {
  const login = req.session.login
  delete req.session.login
  if (!login || Date.now() - login.started > 5 * 60 * 1000) {
    return res.status(400).send('Login expired. Start again at /')
  }
  const url = new URL(redirect)
  url.search = new URL(req.originalUrl, origin).search
  const tokens = await oidc.authorizationCodeGrant(config, url, {
    pkceCodeVerifier: login.verifier,
    expectedState: login.state,
    expectedNonce: login.nonce,
    idTokenExpected: true
  })
  const { iss, sub } = tokens.claims()
  req.session.regenerate(error => {
    if (error) return next(error)
    req.session.user = { iss, sub }
    res.redirect('/private')
  })
})

app.get('/private', (req, res) => {
  if (!req.session.user) return res.sendStatus(401)
  res.send('Signed in. <form method="post" action="/logout"><button>Sign out</button></form>')
})

app.post('/logout', (req, res, next) => {
  if (req.get('origin') !== origin) return res.sendStatus(403)
  req.session.destroy(error => {
    if (error) return next(error)
    res.clearCookie('demo.sid').redirect(303, '/')
  })
})

app.use((_error, _req, res, _next) => {
  res.status(400).send('Sign-in failed. Start again at /')
})

app.listen(3000, '127.0.0.1', () => console.log('Open ' + origin))
