import { http } from './http'

function filenameFrom(disposition: string | undefined, fallback: string): string {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition ?? '')
  return match?.[1] ? decodeURIComponent(match[1]) : fallback
}

/** Descarga un archivo de la API (Excel/PDF) respetando el nombre que manda el servidor. */
export async function downloadFile(url: string, params: Record<string, string | number>, fallbackName: string): Promise<void> {
  const response = await http.get<Blob>(url, { params, responseType: 'blob' })
  const href = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = href
  link.download = filenameFrom(response.headers['content-disposition'] as string | undefined, fallbackName)
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(href)
}
