import { SearchParams, SearchResponse, SearchResult, Suggestion, SearchFacets, PaperFiguresResponse } from "@/types/paper";
import { User } from "@/types/auth";


const API_BASE_URL = 
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";


export class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
        this.name = "ApiError";
    }
}

function buildQueryString(params: Record<string, unknown>): string {
    const searchParams = new URLSearchParams();
    for(const [key, value] of Object.entries(params)) {
        if(value !== undefined && value !== null && value !== "") {
            searchParams.set(key, String(value));
        }
    }
    return searchParams.toString();
}

export async function searchPapers(
    params: SearchParams
): Promise<SearchResponse> {
    const queryString = buildQueryString({ ...params });
    const response = await fetch(`${API_BASE_URL}/search?${queryString}`);
    
    if(!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Search request failed with status ${response.status}`,
            response.status
        );
    }
    return response.json();
}

export async function getSearchFacets(
    params: Pick<SearchParams, "q" | "year_min" | "year_max" | "has_doi" | "min_citations" | "venue">
): Promise<SearchFacets> {
    const queryString = buildQueryString({ ...params });
    const response = await fetch(`${API_BASE_URL}/search/facets?${queryString}`);

    if (!response.ok) {
        return { top_authors: [], top_venues: [], year_histogram: [] };
    }
    return response.json();
}

export async function getPaperById(id: string): Promise<SearchResult> {
    const response = await fetch(`${API_BASE_URL}/papers/${id}`);

    if(!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }

    return response.json();
}

export async function getSuggestions(partialQuery: string): Promise<Suggestion[]> {
    if (partialQuery.trim() === "") return [];

    try {
        const response = await fetch(
            `${API_BASE_URL}/suggest?q=${encodeURIComponent(partialQuery)}`
        );
        if(!response.ok) return [];
        return response.json();
    } catch {
        return [];
    }
}

export async function signup(email: string, password: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Signup failed with status ${response.status}`,
            response.status
        );
    }
    return response.json();
}

export async function login(email: string, password: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Login failed with status ${response.status}`,
            response.status
        );
    }
    return response.json();
}

export async function logout(): Promise<void> {
    await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
    });
}

export async function getCurrentUser(): Promise<User | null> {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            credentials: "include",
        });
        if (!response.ok) return null;
        return response.json();
    } catch {
        return null;
    }
}

export async function savePaper(paperId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/papers/${paperId}/save`, {
        method: "POST",
        credentials: "include",
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Save failed with status ${response.status}`,
            response.status
        );
    }
}

export async function unsavePaper(paperId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/papers/${paperId}/save`, {
        method: "DELETE",
        credentials: "include",
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Unsave failed with status ${response.status}`,
            response.status
        );
    }
}

export async function getSavedPaperIds(): Promise<string[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/me/saved-paper-ids`, {
            credentials: "include",
        });
        if (!response.ok) return [];
        return response.json();
    } catch {
        return [];
    }
}

export async function getSavedPapers(page: number = 1, limit: number = 20): Promise<SearchResponse> {
    const queryString = buildQueryString({ page, limit });
    const response = await fetch(`${API_BASE_URL}/me/saved-papers?${queryString}`, {
        credentials: "include",
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }
    return response.json();
}

export async function verifyEmail(token: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email?token=${encodeURIComponent(token)}`, {
        method: "POST",
        credentials: "include",
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Verification failed with status ${response.status}`,
            response.status
        );
    }
}

export async function resendVerification(): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: "POST",
        credentials: "include",
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }
}

export async function getPaperReferences(paperId: string): Promise<SearchResult[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/papers/${paperId}/references`);
        if (!response.ok) return [];
        return response.json();
    } catch {
        return [];
    }
}

export async function getPaperCitedBy(paperId: string): Promise<SearchResult[]> {
    try {
        const response = await fetch(`${API_BASE_URL}/papers/${paperId}/cited-by`);
        if (!response.ok) return [];
        return response.json();
    } catch {
        return [];
    }
}

export async function forgotPassword(email: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }), 
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: newPassword}),
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new ApiError(
            body?.detail || `Request failed with status ${response.status}`,
            response.status
        );
    }
}

export async function getPaperFigures(paperId: string): Promise<PaperFiguresResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/papers/${paperId}/figures`);
        if (!response.ok) return { figures: [], has_oa_pdf: false };
        return response.json();
    } catch {
        return { figures: [], has_oa_pdf: false };
    }
}

export function getPaperDownloadUrl(paperId: string): string {
    return `${API_BASE_URL}/papers/${paperId}/download`;
}

export async function getPaperDownloadInfo(paperId: string): Promise<{ available: boolean }> {
    try {
        const response = await fetch(`${API_BASE_URL}/papers/${paperId}/download-info`);
        if (!response.ok) return { available: false };
        return response.json();
    } catch {
        return { available: false };
    }
}