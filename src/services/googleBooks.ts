import { Book } from "../types";

const BASE_URL = "https://www.googleapis.com/books/v1/volumes";
const API_KEY = "AIzaSyC3dgDirw9vgWOzcxgJla7JYeZqyg_o_w4";

interface GoogleBooksVolume {
  id: string;
  volumeInfo: {
    title?: string;
    authors?: string[];
    description?: string;
    categories?: string[];
    averageRating?: number;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
      small?: string;
      medium?: string;
      large?: string;
    };
  };
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
}

function mapVolume(item: GoogleBooksVolume): Book {
  const info = item.volumeInfo;
  // Prefer the largest available image, fall back to thumbnail
  const rawThumbnail =
    info.imageLinks?.large ??
    info.imageLinks?.medium ??
    info.imageLinks?.small ??
    info.imageLinks?.thumbnail ??
    info.imageLinks?.smallThumbnail;

  // Force HTTPS and request a 400px-wide version via Google's image resize service
  const coverImage = rawThumbnail
    ?.replace(/^http:\/\//, "https://")
    ?.replace(/&zoom=\d/, "")
    ?.replace(/&edge=\w+/, "")
    .concat("&fife=w400");

  return {
    id: item.id,
    title: info.title ?? "Unknown Title",
    author: info.authors?.join(", ") ?? "Unknown Author",
    mood: "",
    coverColor: "#1C1C1E",
    coverImage,
    description: info.description,
    categories: info.categories,
    rating: info.averageRating,
  };
}

export async function searchBooks(
  query: string,
  maxResults = 12,
): Promise<Book[]> {
  const url = `${BASE_URL}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&printType=books&key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok)
    throw new Error(`Google Books API error: ${response.status}`);

  const data: GoogleBooksResponse = await response.json();
  return data.items?.map(mapVolume) ?? [];
}

export async function fetchTrending(maxResults = 12): Promise<Book[]> {
  const url = `${BASE_URL}?q=subject:fiction&orderBy=relevance&maxResults=${maxResults}&printType=books&key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok)
    throw new Error(`Google Books API error: ${response.status}`);

  const data: GoogleBooksResponse = await response.json();
  return data.items?.map(mapVolume) ?? [];
}

export async function fetchPopular(maxResults = 12): Promise<Book[]> {
  const url = `${BASE_URL}?q=bestseller&orderBy=relevance&maxResults=${maxResults}&printType=books&key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok)
    throw new Error(`Google Books API error: ${response.status}`);

  const data: GoogleBooksResponse = await response.json();
  return data.items?.map(mapVolume) ?? [];
}

export async function fetchTrendingNonfiction(maxResults = 12): Promise<Book[]> {
  const url = `${BASE_URL}?q=subject:nonfiction&orderBy=relevance&maxResults=${maxResults}&printType=books&key=${API_KEY}`;
  const response = await fetch(url);

  if (!response.ok)
    throw new Error(`Google Books API error: ${response.status}`);

  const data: GoogleBooksResponse = await response.json();
  return data.items?.map(mapVolume) ?? [];
}
