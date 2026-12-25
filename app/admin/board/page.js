import { redirect } from "next/navigation";
import Board from "@/components/Board";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Print board" };
export default async function Page() {
  if (!(await isAdmin())) redirect("/admin");
  return <Board />;
}
