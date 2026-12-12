const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

export async function fetchFromLaravel(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...options.headers,
      },
      cache: "no-store",
      ...options,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.warn(`Laravel API Warning [${response.status}]:`, errorData)
      return null
    }

    return await response.json()
  } catch (error) {
    console.error(`Failed to fetch from Laravel API endpoint ${endpoint}:`, error)
    return null
  }
}

// GETters
export async function getRooms() { return await fetchFromLaravel("/public/rooms") }
export async function getReservations() { return await fetchFromLaravel("/public/reservations") }
export async function getClientDemands() { return await fetchFromLaravel("/public/demands") }
export async function getHousekeepingTasks() { return await fetchFromLaravel("/public/housekeeping") }
export async function getDiningOrders() { return await fetchFromLaravel("/public/dining") }
export async function getExperiences() { return await fetchFromLaravel("/public/experiences") }
export async function getSpaBookings() { return await fetchFromLaravel("/public/spa") }
export async function getSettings() { return await fetchFromLaravel("/public/settings") }
export async function updateSettings(data: Record<string, any>) {
  return await fetchFromLaravel("/public/settings", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function uploadSettingImage(file: File): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const formData = new FormData()
    formData.append("image", file)

    const response = await fetch(`${API_BASE_URL}/public/settings/upload-image`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return { success: false, error: data.message || data.error || "Erreur lors de l'envoi de l'image" }
    }

    return { success: true, url: data.url }
  } catch (err: any) {
    return { success: false, error: err.message || "Erreur réseau" }
  }
}

// Image upload helper for rooms (single image)
export async function uploadRoomImage(file: File): Promise<{ success: boolean; url?: string; full_url?: string; error?: string }> {
  try {
    const formData = new FormData()
    formData.append("image", file)

    const response = await fetch(`${API_BASE_URL}/public/rooms/upload-image`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return { success: false, error: data.message || data.error || "Erreur lors du téléversement de l'image" }
    }

    return { success: true, url: data.url, full_url: data.full_url }
  } catch (err: any) {
    console.error("Failed to upload image:", err)
    return { success: false, error: err.message || "Erreur réseau lors de l'envoi de l'image" }
  }
}

// Multi-image upload helper for rooms
export async function uploadRoomImages(files: File[]): Promise<{ success: boolean; urls: string[]; error?: string }> {
  try {
    const formData = new FormData()
    for (const file of files) {
      formData.append("images[]", file)
    }

    const response = await fetch(`${API_BASE_URL}/public/rooms/upload-images`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      return { success: false, urls: [], error: data.message || data.error || "Erreur lors du téléversement des images" }
    }

    return { success: true, urls: data.urls || [] }
  } catch (err: any) {
    console.error("Failed to upload images:", err)
    return { success: false, urls: [], error: err.message || "Erreur réseau lors de l'envoi des images" }
  }
}

// Utility to resolve any room image to a displayable URL
export function getRoomImageUrl(imagePath?: string | null, fallback = "/images/room-jardin.png"): string {
  if (!imagePath || typeof imagePath !== "string" || imagePath.trim() === "") {
    return fallback
  }

  const trimmed = imagePath.trim()

  // Full URLs or data URIs
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed
  }

  // Laravel public storage
  if (trimmed.startsWith("/storage") || trimmed.startsWith("storage/")) {
    const cleanStorage = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
    const backendRoot = API_BASE_URL.replace(/\/api\/?$/, "")
    return `${backendRoot}${cleanStorage}`
  }

  // Local public paths (e.g. /images/room-jardin.png)
  if (trimmed.startsWith("/")) {
    return trimmed
  }

  return `/${trimmed}`
}

// Generic CRUD helpers
export async function createResource(resource: string, data: any) {
  return await fetchFromLaravel(`/public/${resource}`, {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function updateResource(resource: string, id: string | number, data: any) {
  return await fetchFromLaravel(`/public/${resource}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function deleteResource(resource: string, id: string | number) {
  return await fetchFromLaravel(`/public/${resource}/${id}`, {
    method: "DELETE",
  })
}
