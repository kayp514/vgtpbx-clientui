// JSON fetch helper for the calls and chat UI (from dev-vogat-v1).
interface ApplicationError extends Error {
  info: string;
  status: number;
}

export const fetcher = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, options);

  if (!res.ok) {
    const error = new Error(
      'An error occurred while fetching the data.',
    ) as ApplicationError;

    error.info = await res.json();
    error.status = res.status;

    throw error;
  }

  return res.json();
};

