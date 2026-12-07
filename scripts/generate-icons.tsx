/**
 * 로컬 전용 1회성 스크립트. PWA 설치 아이콘(public/icons/*)을 생성한다.
 * 배포된 앱은 이 스크립트를 호출하지 않고 생성된 PNG 파일만 사용한다.
 *
 * 사용법: npx tsx scripts/generate-icons.ts
 */
import { ImageResponse } from "next/og";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

const OUT_DIR = path.join(__dirname, "..", "public", "icons");

function icon(size: number) {
  const padding = Math.round(size * 0.14);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#4f46e5",
        borderRadius: size * 0.18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: size - padding * 2,
          height: size - padding * 2,
          color: "#ffffff",
          fontSize: size * 0.56,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        日
      </div>
    </div>
  );
}

async function generate(size: number, filename: string) {
  const response = new ImageResponse(icon(size), { width: size, height: size });
  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(path.join(OUT_DIR, filename), buffer);
  console.log(`생성됨: ${filename} (${size}x${size})`);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  await generate(192, "icon-192.png");
  await generate(512, "icon-512.png");
}

main().catch((err) => {
  console.error("아이콘 생성 실패:", err);
  process.exit(1);
});
