const EXEC_SECTION_RE = /^(?:executive|professional)?\s*(?:profile|summary)$|objective|about me/i;
const ROLE_LEAD_RE = /^[^.;:]{2,70}\s+at\s+[^.;:]{2,70}\.?$/i;
const KEY_SKILLS_RE = /^key skills\s*:\s*(.+)$/i;
const QUANTIFIED_HIGHLIGHT_RE =
  /^(?:led|increased|reduced|raised|cut|improved|grew|saved|generated|achieved|launched|built|introduced|delivered|managed|oversaw|directed|spearheaded|established|drove)\b/i;

function polishExecutiveLine(raw: string): string {
  let text = raw
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
  if (!text) return "";
  if (!/[.!?]["')\]]*$/.test(text)) {
    text = text
      .replace(
        /\s+(?:with\s+a\s+proven|with\s+an?|and\s+a|in|of|at|to|for|with|and|or|the|a|an|across|from|by|into|including)\s*$/i,
        "",
      )
      .trim();
    text = text.replace(/[,;:\-–—]+$/, "").trim();
    if (text && !/[.!?]["')\]]*$/.test(text)) {
      text = `${text}.`;
    }
  }
  return text;
}

function ExecutiveProfileContent({ text }: { text: string }) {
  const rawLines = text
    .split(/\r?\n/)
    .flatMap((line) => line.split(/\s*\|\s*(?=[•●▪◦]\s*)/))
    .map((line) => line.trim())
    .filter(Boolean);
  const bullet = /^(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/;

  let roleLead = "";
  const overviewSentences: string[] = [];
  const highlights: string[] = [];
  const skills: string[] = [];

  for (const rawLine of rawLines) {
    const isBullet = bullet.test(rawLine);
    const cleaned = polishExecutiveLine(isBullet ? rawLine.replace(bullet, "") : rawLine);
    if (!cleaned) continue;

    const skillsMatch = KEY_SKILLS_RE.exec(cleaned);
    if (skillsMatch) {
      for (const item of skillsMatch[1].split(/[;|]+/)) {
        const skill = item.replace(/\.+$/, "").trim();
        if (skill && !skills.some((existing) => existing.toLowerCase() === skill.toLowerCase())) {
          skills.push(skill);
        }
      }
      continue;
    }

    if (
      !roleLead &&
      !overviewSentences.length &&
      !highlights.length &&
      !isBullet &&
      ROLE_LEAD_RE.test(cleaned) &&
      cleaned.split(/\s+/).length <= 14
    ) {
      roleLead = cleaned.replace(/\.$/, "");
      continue;
    }

    if (isBullet || (QUANTIFIED_HIGHLIGHT_RE.test(cleaned) && /\d/.test(cleaned))) {
      highlights.push(cleaned);
      continue;
    }

    overviewSentences.push(cleaned);
  }

  const overviewParagraphs: string[] = [];
  if (overviewSentences.length === 1) {
    overviewParagraphs.push(overviewSentences[0]);
  } else if (overviewSentences.length === 2) {
    overviewParagraphs.push(overviewSentences.join(" "));
  } else if (overviewSentences.length > 2) {
    const splitAt = Math.ceil(overviewSentences.length / 2);
    overviewParagraphs.push(overviewSentences.slice(0, splitAt).join(" "));
    overviewParagraphs.push(overviewSentences.slice(splitAt).join(" "));
  }

  return (
    <div className="candidate-cv-copy is-executive">
      {roleLead && <p className="candidate-exec-lead">{roleLead}</p>}
      {overviewParagraphs.length > 0 && (
        <div className="candidate-exec-overview">
          {overviewParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      )}
      {highlights.length > 0 && (
        <div className="candidate-exec-block">
          <span className="candidate-exec-subheading">Key Highlights</span>
          <ul className="candidate-exec-highlights">
            {highlights.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {skills.length > 0 && (
        <div className="candidate-exec-block">
          <span className="candidate-exec-subheading">Key Skills</span>
          <div className="candidate-exec-skills">
            {skills.map((skill, index) => (
              <span className="candidate-exec-skill-pill" key={index}>
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Format extracted plain text without changing the saved CV fields. */
export default function CvProfileContent({
  text,
  title,
  paragraph = false,
}: {
  text: string;
  title: string;
  paragraph?: boolean;
}) {
  if (/<(?:p|div|ul|ol|li|strong|b|span|h[1-6])(?:\s|>)/i.test(text))
    return (
      <div className="candidate-cv-copy">
        <RichResponsibilities
          html={text}
          alignYearColumns={/^creations?\s*(?:&|and)\s*innovations?$/i.test(title)}
        />
      </div>
    );
  if (paragraph)
    return (
      <div className="candidate-cv-copy is-paragraph">
        {text
          .split(/\r?\n\s*\r?\n/)
          .filter((part) => part.trim())
          .map((part, index) => (
            <p key={index}>
              {part
                .split(/\r?\n/)
                .map((line) => line.replace(/^\s*[•●▪◦*\-]\s*/, "").trim())
                .filter(Boolean)
                .join(" ")}
            </p>
          ))}
      </div>
    );
  if (EXEC_SECTION_RE.test(title)) {
    return <ExecutiveProfileContent text={text} />;
  }
  const lines = text
    .split(/\r?\n/)
    .flatMap((line) => line.split(/\s*\|\s*(?=[•●▪◦]\s*)/))
    .map((line) => line.trim())
    .filter(Boolean);
  const bullet = /^(?:[•●▪◦*\-]\s*|\d+[.)]\s+)/;
  const blocks: Array<{ list: boolean; values: string[] }> = [];
  for (const line of lines) {
    const isBullet = bullet.test(line);
    const previous = blocks.at(-1);
    if (isBullet && previous?.list) previous.values.push(line.replace(bullet, ""));
    else if (!isBullet && previous?.list && !line.includes("|"))
      previous.values[previous.values.length - 1] += " " + line;
    else blocks.push({ list: isBullet, values: [isBullet ? line.replace(bullet, "") : line] });
  }
  return (
    <div className={`candidate-cv-copy${/competenc/i.test(title) ? " is-competencies" : ""}`}>
      {blocks.map((block, index) =>
        block.list ? (
          <ul key={index}>
            {block.values.map((value, i) => (
              <li key={i}>{value}</li>
            ))}
          </ul>
        ) : (
          block.values.map((value, i) => {
            const parts = value.split(/\s*\|\s*/).filter(Boolean);
            if (/^early career$/i.test(title) && parts.length >= 3) {
              const tail = parts.at(-1)?.trim() || "";
              const displayTail = /^(?:19|20)\d{2}$/.test(tail) ? `Year ${tail}` : tail;
              return (
                <div className="candidate-cv-career" key={`${index}-${i}`}>
                  <div>
                    <h3>{parts[0]}</h3>
                    <p>{parts.slice(1, -1).join(" · ")}</p>
                  </div>
                  <span>{displayTail}</span>
                </div>
              );
            }
            return <p key={`${index}-${i}`}>{value}</p>;
          })
        ),
      )}
    </div>
  );
}
import { RichResponsibilities } from "./ResponsibilitiesEditor";
