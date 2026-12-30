import type { GiftRecord } from "@/lib/gifts";

export function downloadKeepsakeCard(gift: GiftRecord, shareUrl: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const gradients: Record<string, [string, string]> = {
    rose: ["#FBF1EE", "#F1D4DA"],
    gold: ["#FBF6E9", "#EBD6AD"],
    midnight: ["#2B1D39", "#6E3657"],
    sky: ["#EDF4FB", "#C9DDF0"],
    sage: ["#F1F5EC", "#D4E3D1"],
    lilac: ["#F4EFFA", "#D8C7EC"],
  };
  const [bg1, bg2] = gradients[gift.theme] ?? gradients.rose;
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, bg1);
  grad.addColorStop(1, bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  const dark = gift.theme === "midnight";
  const ink = dark ? "#FFF7F5" : "#371D27";
  const muted = dark ? "#E0C8D6" : "#7A5C66";

  ctx.strokeStyle = dark ? "rgba(255,255,255,0.25)" : "rgba(116,34,61,0.24)";
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 52, 976, 1246);
  ctx.strokeRect(72, 72, 936, 1206);

  ctx.fillStyle = muted;
  ctx.font = "600 25px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("A LITTLE WORLD MADE WITH LOVE", 540, 210);

  ctx.fillStyle = ink;
  ctx.font = "italic 76px Georgia, serif";
  ctx.fillText("For " + gift.recipientName, 540, 340);

  ctx.font = "600 48px Georgia, serif";
  const headline = gift.headline.length > 34 ? gift.headline.slice(0, 32) + "…" : gift.headline;
  ctx.fillText(headline, 540, 425);

  ctx.fillStyle = muted;
  ctx.font = "30px sans-serif";
  ctx.fillText("Made by " + gift.senderName, 540, 485);

  // Decorative photo / editorial preview
  const imgUrl = gift.content.photos[0]?.url || "/images/birthday-editorial.png";
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(190, 555, 700, 390, 26);
    ctx.clip();
    const scale = Math.max(700 / img.width, 390 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, 540 - dw / 2, 750 - dh / 2, dw, dh);
    ctx.restore();

    ctx.strokeStyle = dark ? "rgba(255,255,255,0.35)" : "rgba(116,34,61,0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(190, 555, 700, 390, 26);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = "italic 42px Georgia, serif";
    ctx.fillText("Scan to open your surprise", 540, 1040);

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(415, 1075, 250, 145, 16);
    ctx.fill();
    ctx.font = "bold 22px monospace";
    const shortUrl = shareUrl.replace(/^https?:\/\//, "");
    ctx.fillStyle = "#4A1C2C";
    ctx.fillText(shortUrl.slice(0, 24), 540, 1155);

    ctx.fillStyle = muted;
    ctx.font = "24px sans-serif";
    ctx.fillText("Dearly · Little worlds, made for the people you love", 540, 1270);

    const link = document.createElement("a");
    link.download = `${gift.slug}-keepsake.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  img.onerror = () => {
    const link = document.createElement("a");
    link.download = `${gift.slug}-keepsake.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  img.src = imgUrl;
}
