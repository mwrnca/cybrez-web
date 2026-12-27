import { useMutation, useQueryClient } from "@tanstack/react-query";

import { formatUserFacingError } from "@/utils/errorUtils";

/**
 * Saves something, then reloads the lists named in `refresh`.
 * `message` is ready to show when it goes wrong.
 */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  refresh: string[],
  fallback: string,
) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: run,
    onSuccess: () =>
      Promise.all(
        refresh.map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      ),
  });
  return {
    ...mutation,
    message: mutation.error
      ? formatUserFacingError(mutation.error, fallback)
      : null,
  };
}
