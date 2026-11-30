"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FloorShare = {
  floorNumber: number;
  amountLabel: string;
};

type SelectedPhoto = {
  file: File;
  previewUrl: string;
  canShare: boolean;
};

type Feedback = {
  kind: "error" | "success";
  message: string;
} | null;

export function ShareBill({
  periodLabel,
  totalLabel,
  floorShares,
  publicPath,
}: {
  periodLabel: string;
  totalLabel: string;
  floorShares: FloorShare[];
  publicPath: string;
}) {
  const router = useRouter();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<SelectedPhoto | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    return () => {
      if (photo) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  const messageBody = [
    `Electricity bill — ${periodLabel}`,
    "",
    `Total: ${totalLabel}`,
    ...floorShares.map(
      (floor) => `Floor ${floor.floorNumber}: ${floor.amountLabel}`,
    ),
  ].join("\n");

  function getShareText() {
    const publicUrl = new URL(publicPath, window.location.origin).href;
    return `${messageBody}\n\nFull breakdown:\n${publicUrl}`;
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFeedback(null);

    if (!file) {
      setPhoto(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setPhoto(null);
      setFeedback({
        kind: "error",
        message: "Choose an image from your camera or photo library.",
      });
      return;
    }

    const canShare =
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });

    setPhoto({
      file,
      previewUrl: URL.createObjectURL(file),
      canShare,
    });
  }

  function removePhoto() {
    setPhoto(null);
    setFeedback(null);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }

  async function shareBill() {
    setFeedback(null);

    if (typeof navigator.share !== "function") {
      setFeedback({
        kind: "error",
        message:
          "This browser cannot open the share sheet. Copy the message and paste it into WhatsApp instead.",
      });
      return;
    }

    const files = photo?.canShare ? [photo.file] : undefined;

    try {
      await navigator.share({
        title: `${periodLabel} electricity bill`,
        text: getShareText(),
        files,
      });
      removePhoto();
      router.push("/admin/bills");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setFeedback({
        kind: "error",
        message:
          "The share sheet could not open. Copy the message and share it from WhatsApp instead.",
      });
    }
  }

  async function copyMessage() {
    setFeedback(null);

    try {
      await navigator.clipboard.writeText(getShareText());
      setFeedback({
        kind: "success",
        message: "Message copied. Paste it into WhatsApp.",
      });
    } catch {
      setFeedback({
        kind: "error",
        message:
          "The message could not be copied. Select the text above and copy it manually.",
      });
    }
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="message-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="message-heading" className="text-xl font-semibold">
              Message
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              This summary and the public bill link will be included.
            </p>
          </div>
          <Link
            href={publicPath}
            className="text-primary focus-visible:ring-ring shrink-0 rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Preview bill
          </Link>
        </div>

        <div className="bg-card mt-5 rounded-xl border p-5 text-sm leading-7 sm:p-6">
          <p className="whitespace-pre-line">{messageBody}</p>
          <p className="mt-4">
            <span className="text-muted-foreground block">Full breakdown:</span>
            <span className="text-primary break-all">{publicPath}</span>
          </p>
        </div>
      </section>

      <section aria-labelledby="photo-heading" className="border-t pt-8">
        <h2 id="photo-heading" className="text-xl font-semibold">
          Bill photo <span className="text-muted-foreground">(optional)</span>
        </h2>
        <p
          id="photo-help"
          className="text-muted-foreground mt-2 text-sm leading-6"
        >
          Choose one government bill image from your phone. It stays on this
          device and is never uploaded.
        </p>

        <Label htmlFor="bill-photo" className="mt-4 w-fit">
          Choose photo
        </Label>
        <Input
          ref={photoInputRef}
          id="bill-photo"
          name="bill-photo"
          type="file"
          accept="image/*"
          aria-describedby="photo-help"
          className="mt-2 h-auto min-h-10 py-1.5"
          onChange={handlePhotoChange}
        />

        {photo ? (
          <div className="bg-card mt-4 overflow-hidden rounded-xl border">
            <Image
              src={photo.previewUrl}
              alt="Selected government electricity bill"
              width={720}
              height={450}
              unoptimized
              className="max-h-72 w-full object-contain"
            />
            <div className="flex min-w-0 items-center justify-between gap-4 border-t px-4 py-3">
              <p className="min-w-0 truncate text-sm" title={photo.file.name}>
                {photo.file.name}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removePhoto}
              >
                Remove
              </Button>
            </div>
          </div>
        ) : null}

        {photo && !photo.canShare ? (
          <p
            className="text-muted-foreground mt-3 text-sm leading-6"
            role="status"
          >
            This browser cannot attach the selected photo automatically. The
            message can still be shared; attach the photo from WhatsApp.
          </p>
        ) : null}
      </section>

      <div className="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={copyMessage}>
          Copy message
        </Button>
        <Button type="button" size="lg" onClick={shareBill}>
          {photo?.canShare ? "Share photo and bill" : "Share bill"}
        </Button>
      </div>

      {feedback ? (
        <p
          className={
            feedback.kind === "error"
              ? "text-destructive text-sm"
              : "text-muted-foreground text-sm"
          }
          role={feedback.kind === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
