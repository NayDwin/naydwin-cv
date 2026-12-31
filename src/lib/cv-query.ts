import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getCvContent } from "./cv.functions";
export const cvContentQueryOptions = () =>
queryOptions({ queryKey: ["cv-content"], queryFn: () => getCvContent() });
export const isOwnerQueryOptions = (userId: string) =>
queryOptions({
queryKey: ["is-owner", userId],
queryFn: async () => {
const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
if (error) throw new Error("Could not check this account's access.");
return data === true;
},
});