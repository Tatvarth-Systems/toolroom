"use client";

import { useRef, useState } from "react";
import { Copy, Download, ListOrdered, Tags, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { downloadBlob } from "@/lib/download";
import { cn } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { MadeFiles } from "@/tools/files/_kit/made-files";
import { SampleButton } from "@/tools/files/_kit/sample-button";
import { SaveCopy } from "@/tools/files/_kit/save-copy";
import type { PlacedFile } from "@/tools/files/_kit/types";

import { runJob } from "../_kit/run-job";
import { separateNames } from "../_kit/save-target";
import { SongForm } from "./song-form";
import {
  findSlips,
  numberSongs,
  openSong,
  saveSong,
  shareDetails,
  type Song,
} from "./songs";

/** Makes a short tune as MP3, to try the page without a file. */
const makeSampleSong = async (): Promise<File> => {
  const tune = await runJob("sample", { kind: "audio" });
  const { data, name } = await runJob("convertAudio", {
    source: { file: tune },
    stem: "01 Somebody - A Short Tune",
    settings: { kind: "mp3", kbps: 128, bits: 16 },
    keepTags: false,
  });
  return new File([data!], name, { type: "audio/mpeg" });
};

/** MP3 Tag Editor: changes title, artist, cover and more without touching the sound. */
const Mp3TagEditor = () => {
  const [songs, setSongs] = useState<readonly Song[]>([]);
  const [chosen, setChosen] = useState<number>();
  const [problems, setProblems] = useState<readonly string[]>([]);
  const [isOpening, setIsOpening] = useState(false);
  const [rename, setRename] = useState(false);
  const [made, setMade] = useState<{
    songs: readonly Song[];
    rename: boolean;
    files: readonly PlacedFile[];
  }>();
  const next = useRef(1);
  const song = songs.find(({ id }) => id === chosen) ?? songs[0];
  const hasSlips = songs.some(
    (entry) => Object.keys(findSlips(entry)).length > 0,
  );
  // Files made before the last change are out of date.
  const current = made?.songs === songs && made.rename === rename && made;

  /** Opens files and adds them to the list. */
  const add = async (files: readonly File[]) => {
    setIsOpening(true);
    const opened: Song[] = [];
    const failed: string[] = [];
    for (const file of files) {
      const id = next.current;
      next.current += 1;
      try {
        opened.push(await openSong(id, file));
      } catch (problem) {
        failed.push(`${file.name}: ${(problem as Error).message}`);
      }
    }
    setSongs((before) => [...before, ...opened]);
    setProblems(failed);
    setIsOpening(false);
  };

  /** Makes a sample and opens it. */
  const addSample = async () => {
    setIsOpening(true);
    try {
      await add([await makeSampleSong()]);
    } catch (problem) {
      setProblems([(problem as Error).message]);
      setIsOpening(false);
    }
  };

  /** Writes the new files. A single one is saved at once. */
  const save = () => {
    const files = songs.map((entry) => saveSong(entry, rename));
    if (files.length === 1) return downloadBlob(files[0], files[0].name);
    const paths = separateNames(
      files.map(({ name, size }) => ({ name, size, duration: 0, notes: [] })),
    );
    setMade({
      songs,
      rename,
      files: files.map((file, index) => ({ path: paths[index], file })),
    });
  };

  return (
    <div className="space-y-5">
      <FileDrop
        accept="audio/mpeg,.mp3"
        multiple
        onFiles={(files) => void add(files)}
        title={songs.length ? "Drop more to add them" : "Drop MP3 files here"}
        hint="One song or a whole album. They stay on your device."
        className={songs.length ? "py-4" : "py-12"}
      />
      {isOpening && (
        <p role="status" className="text-center text-sm text-muted">
          Opening…
        </p>
      )}
      {!songs.length && !isOpening && (
        <div className="flex justify-center">
          <SampleButton onClick={() => void addSample()} />
        </div>
      )}
      {problems.map((problem) => (
        <StatusLine key={problem} error={problem} />
      ))}
      {songs.length > 0 && (
        <ul
          aria-label="Songs"
          className="max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border"
        >
          {songs.map((entry) => (
            <li key={entry.id} className="flex items-center gap-2 pr-2">
              <button
                type="button"
                aria-pressed={entry === song}
                onClick={() => setChosen(entry.id)}
                className={cn(
                  "min-w-0 flex-1 cursor-pointer px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  entry === song ? "bg-accent-soft" : "hover:bg-surface-muted",
                )}
              >
                <span className="block truncate text-sm font-medium">
                  {entry.fields.title || entry.file.name}
                </span>
                <span className="block truncate text-xs text-muted">
                  {[entry.fields.artist, entry.fields.album]
                    .filter(Boolean)
                    .join(" · ") || "No artist or album yet"}
                </span>
              </button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${entry.file.name}`}
                onClick={() =>
                  setSongs(songs.filter(({ id }) => id !== entry.id))
                }
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {song && (
        <>
          <SongForm
            key={song.id}
            song={song}
            onChange={(changed) =>
              setSongs(
                songs.map((entry) => (entry.id === song.id ? changed : entry)),
              )
            }
          />
          {songs.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSongs(shareDetails(songs, song))}
              >
                <Copy aria-hidden="true" />
                Use artist, album, year, genre and cover for all
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSongs(numberSongs(songs))}
              >
                <ListOrdered aria-hidden="true" />
                Number tracks in this order
              </Button>
            </div>
          )}
          <Checkbox
            label="Name files like “Artist - Title.mp3”"
            checked={rename}
            onChange={(event) => setRename(event.target.checked)}
          />
          <Button size="lg" disabled={hasSlips} onClick={save}>
            {songs.length > 1 ? (
              <Tags aria-hidden="true" />
            ) : (
              <Download aria-hidden="true" />
            )}
            {songs.length > 1 ? `Write ${songs.length} files` : "Save MP3"}
          </Button>
          {hasSlips && (
            <StatusLine error="One of the fields has a typing slip. It is marked in red." />
          )}
          {current && (
            <>
              <MadeFiles
                files={current.files.map(({ path, file }) => ({
                  name: path,
                  data: file,
                }))}
              />
              <SaveCopy files={current.files} name="songs" />
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Mp3TagEditor;
