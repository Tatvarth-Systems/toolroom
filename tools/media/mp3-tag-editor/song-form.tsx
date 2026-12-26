"use client";

import { Eraser, FileInput } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import { stemOf } from "../_kit/describe";
import { useFileUrl } from "../_kit/use-file-url";
import { CoverField } from "./cover-field";
import { emptySong, findSlips, type Song } from "./songs";
import { guessFromName, type Field } from "./tag";

const FIELDS: readonly {
  field: Field;
  label: string;
  placeholder?: string;
  isWide?: boolean;
}[] = [
  { field: "title", label: "Title", isWide: true },
  { field: "artist", label: "Artist" },
  { field: "album", label: "Album" },
  { field: "albumArtist", label: "Album artist" },
  { field: "genre", label: "Genre" },
  { field: "year", label: "Year" },
  { field: "track", label: "Track", placeholder: "3/12" },
  { field: "disc", label: "Disc", placeholder: "1/2" },
  { field: "bpm", label: "Beats per minute" },
  { field: "composer", label: "Composer", isWide: true },
];

/** All details of one song. */
export const SongForm = ({
  song,
  onChange,
}: {
  song: Song;
  onChange: (song: Song) => void;
}) => {
  const { file, fields, cover } = song;
  const url = useFileUrl(file);
  const errors = findSlips(song);
  /** Changes one field. */
  const change = (field: Field) => (text: string) =>
    onChange({ ...song, fields: { ...fields, [field]: text } });

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium break-all">{file.name}</p>
        <audio src={url} controls className="w-full" />
      </div>
      <div className="flex flex-col gap-x-8 gap-y-5 sm:flex-row">
        <CoverField
          cover={cover}
          stem={stemOf(file.name)}
          onChange={(next) =>
            onChange({ ...song, cover: next, hasNewCover: true })
          }
        />
        <div className="grid flex-1 gap-4 sm:grid-cols-2">
          {FIELDS.map(({ field, label, placeholder, isWide }) => (
            <TextField
              key={field}
              label={label}
              value={fields[field]}
              placeholder={placeholder}
              error={errors[field]}
              className={isWide ? "sm:col-span-2" : undefined}
              onChange={change(field)}
            />
          ))}
        </div>
      </div>
      <TextField
        label="Comment"
        value={fields.comment}
        rows={2}
        onChange={change("comment")}
      />
      <TextField
        label="Lyrics"
        value={fields.lyrics}
        rows={4}
        onChange={change("lyrics")}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            onChange({
              ...song,
              fields: { ...fields, ...guessFromName(file.name) },
            })
          }
        >
          <FileInput aria-hidden="true" />
          Fill in from the file name
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange(emptySong(song))}
        >
          <Eraser aria-hidden="true" />
          Remove all details
        </Button>
      </div>
    </div>
  );
};
