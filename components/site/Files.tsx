"use client";

import { Fragment, useState } from "react";
import { CopyButton } from "@/components/site/CopyButton";

type File = { path: string; code: string; html: string };
const loads = new Map<string, Promise<File[]>>();

function load(name: string) {
  const known = loads.get(name);
  if (known) return known;
  const files = fetch(`/code/${name}`).then((response) => {
    if (!response.ok) throw new Error(response.statusText);
    return response.json() as Promise<File[]>;
  });
  loads.set(name, files);
  files.catch(() => loads.delete(name)); // So pressing again tries again.
  return files;
}

/** Every file a component needs. The code arrives when one is opened or copied. */
export function Files({ name, paths }: { name: string; paths: string[] }) {
  const [files, setFiles] = useState<File[]>();
  const [failed, setFailed] = useState(false);

  function open() {
    setFailed(false);
    load(name).then(setFiles, () => setFailed(true));
  }

  return (
    <ul className="border-t border-site-line">
      {paths.map((path, index) => (
        <li key={path} className="relative border-b border-site-line">
          <details onToggle={(event) => event.currentTarget.open && open()}>
            <summary className="site-focus min-h-11 cursor-pointer py-2.5 pr-20 site-code wrap-anywhere hover:underline">
              {path.split("/").map((part, place) => <Fragment key={place}>{place > 0 && <>/<wbr /></>}{part}</Fragment>)}
            </summary>
            {files ? (
              <pre tabIndex={0} aria-label={path} className="site-focus mb-4 max-h-128 overflow-auto border border-site-line bg-site-raised p-4 site-code">
                <code dangerouslySetInnerHTML={{ __html: files[index].html }} />
              </pre>
            ) : (
              <p role="status" className="pb-4 text-small text-site-quiet">
                {failed ? "The code couldn't be loaded. Close this and open it to try again." : "Loading the code"}
              </p>
            )}
          </details>
          <div className="absolute top-1 right-0">
            <CopyButton label="Copy" text={() => load(name).then((all) => all[index].code)} />
          </div>
        </li>
      ))}
    </ul>
  );
}
