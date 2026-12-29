import Link from "next/link";
import { ArrowRight, Calculator, Compass, ListChecks } from "lucide-react";

export interface ToolListItem {
  href: string;
  title: string;
  description?: string;
  tag?: string;
}

/** Compact list of tools and quizzes: one tap target each, two columns on wide screens (styles: .tool-list in design.css). */
export default function ToolList({ items }: { items: ToolListItem[] }) {
  return (
    <ul className="tool-list">
      {items.map((it) => {
        const Icon = it.href.startsWith("/quizzes") ? ListChecks : it.href.startsWith("/tools") ? Calculator : Compass;
        return (
          <li key={it.href}>
            <Link href={it.href}>
              <span className="tool-list__icon" aria-hidden="true"><Icon size={22} /></span>
              <span className="tool-list__body">
                {it.tag && <span className="tag">{it.tag}</span>}
                <strong>{it.title}</strong>
                {it.description && <span className="card-desc">{it.description}</span>}
              </span>
              <ArrowRight size={16} aria-hidden="true" className="tool-list__go" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
