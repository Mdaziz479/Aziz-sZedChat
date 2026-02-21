import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup, sendUserMetadata } from "../lib/api";
import { collectUserMetadata } from "../lib/metadata";

const useSignUp = () => {
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: signup,
    onSuccess: async (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      try {
        // variables is the signupData passed to mutate; include consent flag
        const includeSensitive = variables?.consentMetadata === true;
        const metadata = await collectUserMetadata({ includeSensitive });
        if (includeSensitive || metadata) {
          await sendUserMetadata(metadata);
        }
      } catch (err) {
        console.warn("Failed to send metadata after signup", err?.message || err);
      }
    },
  });

  return { isPending, error, signupMutation: mutate };
};
export default useSignUp;
