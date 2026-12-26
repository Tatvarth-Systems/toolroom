"use client";

import { useEffect, useState } from "react";

/** Shows a GIF from this device. A canvas would stand still, and the site allows only data addresses for pictures. */
export const MovingPicture = ({
  data,
  alt = "The new GIF",
}: {
  data: Blob;
  alt?: string;
}) => {
  const [shown, setShown] = useState<{ of: Blob; url: string }>();
  useEffect(() => {
    const reader = new FileReader();
    /** Keeps the address once the file is read. */
    reader.onload = () => setShown({ of: data, url: reader.result as string });
    reader.readAsDataURL(data);
    return () => {
      reader.onload = null;
    };
  }, [data]);
  return (
    shown?.of === data && (
      // eslint-disable-next-line @next/next/no-img-element -- a data address made on this device
      <img
        src={shown.url}
        alt={alt}
        className="max-h-96 max-w-full rounded-md"
      />
    )
  );
};
