import { isPolish } from "@/lib/portfolio-language"

export async function generateMetadata() {
  return { title: await isPolish() ? "Realizacje | DEMIGOD" : "Case Studies | DEMIGOD" }
}

export default function Page() { return null }
