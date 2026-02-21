import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login, sendUserMetadata } from "../lib/api";
import { collectUserMetadata } from "../lib/metadata";

const useLogin = () => {
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: login,
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      try {
        const metadata = collectUserMetadata();
        await sendUserMetadata(metadata);
      } catch (err) {
        // fail silently
        console.warn("Failed to send user metadata", err?.message || err);
      }
    },
  });

  return { error, isPending, loginMutation: mutate };
};

export default useLogin;
