export interface Suggestion {
    id: string;
    title: string;
}

export interface Author {
    display_name: string;
    order: number;
}

export interface SearchResult {
    id: string;
    title: string;
    abstract: string | null;
    year: number | null;
    doi: string | null;
    citation_count: number | null;
    venue_name: string | null;
    authors: Author[];
    relevance_score: number | null;
}

export interface SearchResponse {
    query: string;
    total_results: number;
    page: number;
    total_pages: number;
    results: SearchResult[];
}

export interface SearchParams {
    q?: string;
    year_min?: number;
    year_max?: number;
    has_doi?: boolean;
    min_citations?: number;
    venue?: string;
    sort_by?: "relevance" | "citations" | "recency";
    dedupe?: boolean;
    limit?: number;
    page?: number;
}

export interface AuthorFacet {
    id: string;
    name: string;
    paper_count: number;
}

export interface VenueFacet {
    name: string;
    paper_count: number;
}

export interface YearFacet {
    year: number;
    count: number;
}

export interface SearchFacets {
    top_authors: AuthorFacet[];
    top_venues: VenueFacet[];
    year_histogram: YearFacet[];
}

export interface PaperFigure {
  page: number;
  width: number;
  height: number;
  data_url: string;
}

export interface PaperFiguresResponse {
  figures: PaperFigure[];
  has_oa_pdf: boolean;
  extraction_failed?: boolean;
}