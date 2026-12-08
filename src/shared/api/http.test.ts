import { http as mswHttp, HttpResponse } from 'msw/http'
import { useSessionStore } from '@/shared/auth/session.store'
import { signIn } from '@/test/render'
import { fail, tokens } from '@/test/handlers'
import { server } from '@/test/server'
import { ApiError } from './api-error'
import { http } from './http'

describe('cliente HTTP', () => {
  it('envía el access token como Bearer', async () => {
    signIn()
    let authorization: string | null = null
    server.use(
      mswHttp.get('*/api/v1/ping', ({ request }) => {
        authorization = request.headers.get('Authorization')
        return HttpResponse.json({ success: true, message: 'OK', data: 'pong' })
      }),
    )

    await http.get('/ping')

    expect(authorization).toBe('Bearer access-1')
  })

  it('ante un 401 renueva el token UNA sola vez y reintenta las peticiones', async () => {
    signIn()
    let refreshCalls = 0
    server.use(
      mswHttp.post('*/api/v1/auth/refresh', ({ request }) => {
        refreshCalls += 1
        expect(request.headers.get('Authorization')).toBe('Bearer refresh-1')
        return HttpResponse.json({ success: true, message: 'OK', data: tokens('2') })
      }),
      mswHttp.get('*/api/v1/ping', ({ request }) =>
        request.headers.get('Authorization') === 'Bearer access-2'
          ? HttpResponse.json({ success: true, message: 'OK', data: 'pong' })
          : fail(401, 'UNAUTHENTICATED', 'No autenticado'),
      ),
    )

    const responses = await Promise.all([http.get('/ping'), http.get('/ping'), http.get('/ping')])

    expect(responses.map((r) => r.data.data)).toEqual(['pong', 'pong', 'pong'])
    expect(refreshCalls).toBe(1)
    expect(useSessionStore.getState().tokens?.accessToken).toBe('access-2')
  })

  it('si el refresh falla cierra la sesión', async () => {
    signIn()
    server.use(
      mswHttp.post('*/api/v1/auth/refresh', () => fail(401, 'UNAUTHENTICATED', 'No autenticado')),
      mswHttp.get('*/api/v1/ping', () => fail(401, 'UNAUTHENTICATED', 'No autenticado')),
    )

    await expect(http.get('/ping')).rejects.toBeInstanceOf(ApiError)
    expect(useSessionStore.getState().tokens).toBeNull()
    expect(useSessionStore.getState().endReason).toBe('expired')
  })

  it('si el backend desactiva al usuario (403 USER_INACTIVE) cierra la sesión con ese motivo', async () => {
    signIn()
    server.use(mswHttp.get('*/api/v1/ping', () => fail(403, 'USER_INACTIVE', 'El usuario está inactivo.')))

    await expect(http.get('/ping')).rejects.toBeInstanceOf(ApiError)
    expect(useSessionStore.getState().tokens).toBeNull()
    expect(useSessionStore.getState().endReason).toBe('inactive')
  })

  it('un 403 normal (sin permiso) NO cierra la sesión', async () => {
    signIn()
    server.use(mswHttp.get('*/api/v1/ping', () => fail(403, 'FORBIDDEN', 'No tienes permiso.')))

    await expect(http.get('/ping')).rejects.toMatchObject({ message: 'No tienes permiso.' })
    expect(useSessionStore.getState().tokens).not.toBeNull()
  })

  it('renueva antes de enviar si el access token está por expirar', async () => {
    signIn()
    useSessionStore.setState((s) => ({ tokens: s.tokens && { ...s.tokens, accessTokenExpiresAt: new Date(Date.now() + 5_000).toISOString() } }))
    server.use(
      mswHttp.post('*/api/v1/auth/refresh', () => HttpResponse.json({ success: true, message: 'OK', data: tokens('3') })),
      mswHttp.get('*/api/v1/ping', ({ request }) => HttpResponse.json({ success: true, message: 'OK', data: request.headers.get('Authorization') })),
    )

    const { data } = await http.get('/ping')

    expect(data.data).toBe('Bearer access-3')
  })

  it('normaliza los errores de la API en ApiError', async () => {
    signIn()
    server.use(mswHttp.get('*/api/v1/ping', () => fail(422, 'VALIDATION_ERROR', 'Datos inválidos', { email: ['Requerido'] })))

    const error = await http.get('/ping').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 422, code: 'VALIDATION_ERROR', errors: { email: ['Requerido'] } })
    expect((error as ApiError).isValidation).toBe(true)
  })
})
