import { Reveal } from "./reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "center" | "start";
}

export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  align = "center",
}: SectionHeadingProps) {
  return (
    <Reveal
      className={cn(
        "mb-12 flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-start"
      )}
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-medium text-secondary-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
        {eyebrow}
      </span>
      <h2 className="text-3xl font-extrabold leading-snug text-foreground md:text-4xl">
        {title}{" "}
        {highlight ? <span className="text-primary">{highlight}</span> : null}
      </h2>
      {description ? (
        <p className="max-w-2xl text-base leading-8 text-muted-foreground">
          {description}
        </p>
      ) : null}
      <span className="mt-1 block h-1 w-16 rounded-full bg-gradient-to-l from-primary to-teal-300" />
    </Reveal>
  );
}
