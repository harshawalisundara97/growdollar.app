import React, { useMemo } from 'react';
import Svg, { G, Path, Circle, Ellipse, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';
import { lighten, darken, mix } from '../../utils/color';
import { clampStage } from '../../utils/plantMath';

// Volumetric ("3D-style") SVG plant art.
//
// Coordinate space: 200 × 200, plant base (soil line) at BASE_Y.
// Each plant type has its own silhouette; `stage` (0–10) drives size and
// features; the plant's stored `color` tints its signature part
// (petals / canopy / cactus body / blossom).

export const VIEWBOX = 200;
export const BASE_Y = 194;
const CX = 100;

const FOLIAGE = { base: '#4E9A4A', light: '#9BD27A', dark: '#245A2E' };

let instance = 0;

// ---------------------------------------------------------------- shapes --

// Leaf pointing "up" from (0,0); place with translate/rotate.
const leafD = (len, wid) =>
  `M0 0 C ${wid} ${-len * 0.25} ${wid * 0.85} ${-len * 0.78} 0 ${-len} C ${-wid * 0.85} ${-len * 0.78} ${-wid} ${-len * 0.25} 0 0 Z`;

const Leaf = ({ x, y, len, wid, angle, fill, rib }) => (
  <G transform={`translate(${x} ${y}) rotate(${angle})`}>
    <Path d={leafD(len, wid)} fill={fill} />
    {rib ? <Path d={`M0 0 Q ${wid * 0.12} ${-len * 0.5} 0 ${-len * 0.9}`} stroke={rib} strokeWidth={0.9} fill="none" opacity={0.55} /> : null}
  </G>
);

const Stem = ({ height, width, fill, bend = 3, x = CX }) => (
  <Path
    d={`M${x} ${BASE_Y} C ${x + bend} ${BASE_Y - height * 0.4} ${x - bend} ${BASE_Y - height * 0.72} ${x} ${BASE_Y - height}`}
    stroke={fill}
    strokeWidth={width}
    strokeLinecap="round"
    fill="none"
  />
);

const SmallFlower = ({ x, y, r, color, center }) => (
  <G>
    {[0, 72, 144, 216, 288].map((a) => {
      const rad = (a * Math.PI) / 180;
      return <Circle key={a} cx={x + Math.cos(rad) * r} cy={y + Math.sin(rad) * r} r={r * 0.95} fill={color} />;
    })}
    <Circle cx={x} cy={y} r={r * 0.6} fill={center} />
  </G>
);

// ------------------------------------------------------------ early life --

function Seed({ ids, tint }) {
  return (
    <G>
      <Ellipse cx={CX} cy={BASE_Y + 1} rx={16} ry={4} fill="#3B2817" opacity={0.35} />
      <G transform={`translate(${CX} ${BASE_Y - 5}) rotate(-24)`}>
        <Ellipse cx={0} cy={0} rx={8.5} ry={5.6} fill={`url(#seed-${ids})`} />
        <Path d="M-6 -1 Q 0 -4 6 -1" stroke={lighten(tint, 0.5)} strokeWidth={1} fill="none" opacity={0.7} />
      </G>
      <Path d={`M${CX + 3} ${BASE_Y - 10} q 1 -4 4 -5`} stroke={FOLIAGE.light} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </G>
  );
}

function Sprout({ ids, type }) {
  if (type === 'Cactus') {
    return (
      <G>
        <Ellipse cx={CX} cy={BASE_Y - 9} rx={9} ry={10} fill={`url(#body-${ids})`} />
        {[-4, 0, 4].map((dx) => (
          <Path key={dx} d={`M${CX + dx} ${BASE_Y - 17} l0 -2.5`} stroke="#F3F0DA" strokeWidth={0.9} strokeLinecap="round" />
        ))}
      </G>
    );
  }
  return (
    <G>
      <Stem height={18} width={2.6} fill={`url(#stem-${ids})`} bend={2} />
      <Leaf x={CX} y={BASE_Y - 17} len={12} wid={6} angle={-62} fill={`url(#leaf-${ids})`} />
      <Leaf x={CX} y={BASE_Y - 17} len={12} wid={6} angle={62} fill={`url(#leaf-${ids})`} />
    </G>
  );
}

// ------------------------------------------------------------- per type --

function Sunflower({ s, ids, color }) {
  const stemH = 30 + (s - 2) * 13.5;
  const topY = BASE_Y - stemH;
  const leaves = Math.min(1 + Math.floor((s - 2) / 2), 4);
  const petalLen = 10 + (s - 6) * 3.5;
  const discR = 7 + (s - 6) * 2.2;
  const petals = 16;
  return (
    <G>
      <Stem height={stemH} width={3.6 + s * 0.45} fill={`url(#stem-${ids})`} />
      {Array.from({ length: leaves }).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const len = 24 + s * 2 - i * 3;
        return (
          <Leaf
            key={i}
            x={CX + side}
            y={BASE_Y - stemH * (0.22 + 0.17 * i)}
            len={len}
            wid={len * 0.42}
            angle={side * (58 - i * 5)}
            fill={`url(#leaf-${ids})`}
            rib={FOLIAGE.dark}
          />
        );
      })}
      {s <= 3 ? (
        <>
          <Leaf x={CX} y={topY} len={12} wid={6} angle={-35} fill={`url(#leaf-${ids})`} />
          <Leaf x={CX} y={topY} len={12} wid={6} angle={35} fill={`url(#leaf-${ids})`} />
        </>
      ) : null}
      {s >= 4 && s <= 5 ? (
        <G>
          {s === 5
            ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <Leaf key={a} x={CX} y={topY} len={11} wid={3.4} angle={a} fill={color} />
              ))
            : null}
          <Circle cx={CX} cy={topY} r={6 + (s - 4) * 2} fill={`url(#leaf-${ids})`} />
          {[0, 72, 144, 216, 288].map((a) => (
            <Leaf key={a} x={CX} y={topY} len={9} wid={3} angle={a + 20} fill={FOLIAGE.dark} />
          ))}
        </G>
      ) : null}
      {s >= 6 ? (
        <G transform={`translate(${CX + 2} ${topY}) rotate(-8)`}>
          {Array.from({ length: petals }).map((_, i) => {
            const a = (360 / petals) * i + 360 / petals / 2;
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <Leaf
                key={`b${i}`}
                x={Math.cos(rad) * discR * 0.7}
                y={Math.sin(rad) * discR * 0.7}
                len={petalLen * 0.92}
                wid={petalLen * 0.3}
                angle={a}
                fill={darken(color, 0.18)}
              />
            );
          })}
          {Array.from({ length: petals }).map((_, i) => {
            const a = (360 / petals) * i;
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <Leaf
                key={`f${i}`}
                x={Math.cos(rad) * discR * 0.75}
                y={Math.sin(rad) * discR * 0.75}
                len={petalLen}
                wid={petalLen * 0.32}
                angle={a}
                fill={`url(#petal-${ids})`}
              />
            );
          })}
          <Circle cx={0} cy={0} r={discR} fill={`url(#disc-${ids})`} />
          {s >= 8
            ? Array.from({ length: 21 }).map((_, i) => {
                const r = Math.sqrt(i / 21) * discR * 0.82;
                const t = i * 2.39996;
                return <Circle key={i} cx={Math.cos(t) * r} cy={Math.sin(t) * r} r={0.9} fill="#2A1608" opacity={0.7} />;
              })
            : null}
        </G>
      ) : null}
    </G>
  );
}

function Rose({ s, ids, color }) {
  const stemH = 26 + (s - 2) * 11;
  const topY = BASE_Y - stemH;
  const clusters = Math.min(1 + Math.floor((s - 2) / 2), 4);
  const R = 10 + (s - 6) * 3.2;
  return (
    <G>
      <Stem height={stemH} width={2.8 + s * 0.22} fill={`url(#stem-${ids})`} bend={4} />
      {Array.from({ length: Math.floor(stemH / 18) }).map((_, i) => {
        const y = BASE_Y - 12 - i * 18;
        const side = i % 2 === 0 ? 1 : -1;
        return <Path key={`t${i}`} d={`M${CX + side * 1.5} ${y} l${side * 4} -2 l${-side * 4} -1.5 Z`} fill={FOLIAGE.dark} />;
      })}
      {Array.from({ length: clusters }).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const y = BASE_Y - stemH * (0.25 + 0.18 * i);
        const len = 10 + s * 0.9;
        const px = CX + side * 14;
        const py = y - 8;
        return (
          <G key={i}>
            <Path d={`M${CX} ${y} Q ${CX + side * 8} ${y - 2} ${px} ${py}`} stroke={FOLIAGE.dark} strokeWidth={1.4} fill="none" />
            <Leaf x={px} y={py} len={len} wid={len * 0.48} angle={side * 60} fill={`url(#leaf-${ids})`} rib={FOLIAGE.dark} />
            <Leaf x={px} y={py} len={len * 0.85} wid={len * 0.42} angle={side * 20} fill={`url(#leaf-${ids})`} rib={FOLIAGE.dark} />
            <Leaf x={px} y={py} len={len * 0.85} wid={len * 0.42} angle={side * 105} fill={`url(#leaf-${ids})`} rib={FOLIAGE.dark} />
          </G>
        );
      })}
      {s >= 4 && s <= 5 ? (
        <G transform={`translate(${CX} ${topY})`}>
          <Path d={`M0 ${-6 - (s - 4) * 4} C 6 -6 6 2 0 3 C -6 2 -6 -6 0 ${-6 - (s - 4) * 4} Z`} fill={s === 5 ? color : lighten(color, 0.3)} />
          <Leaf x={0} y={3} len={9} wid={3.2} angle={-35} fill={FOLIAGE.dark} />
          <Leaf x={0} y={3} len={9} wid={3.2} angle={35} fill={FOLIAGE.dark} />
        </G>
      ) : null}
      {s >= 6 ? (
        <G transform={`translate(${CX} ${topY - R * 0.2})`}>
          <Leaf x={0} y={R * 0.5} len={R * 0.9} wid={R * 0.25} angle={-50} fill={FOLIAGE.dark} />
          <Leaf x={0} y={R * 0.5} len={R * 0.9} wid={R * 0.25} angle={50} fill={FOLIAGE.dark} />
          {[0, 72, 144, 216, 288].map((a) => {
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <Ellipse
                key={`o${a}`}
                cx={Math.cos(rad) * R * 0.45}
                cy={Math.sin(rad) * R * 0.42}
                rx={R * 0.6}
                ry={R * 0.48}
                fill={`url(#bloom-${ids})`}
                transform={`rotate(${a} ${Math.cos(rad) * R * 0.45} ${Math.sin(rad) * R * 0.42})`}
              />
            );
          })}
          {[36, 126, 216, 306].map((a) => {
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <Ellipse
                key={`m${a}`}
                cx={Math.cos(rad) * R * 0.22}
                cy={Math.sin(rad) * R * 0.2}
                rx={R * 0.42}
                ry={R * 0.34}
                fill={lighten(color, 0.12)}
                stroke={darken(color, 0.25)}
                strokeWidth={0.5}
              />
            );
          })}
          <Circle cx={0} cy={0} r={R * 0.3} fill={darken(color, 0.22)} />
          <Path
            d={`M${-R * 0.18} 0 A ${R * 0.18} ${R * 0.18} 0 1 1 ${R * 0.12} ${R * 0.1} M${-R * 0.05} ${-R * 0.02} A ${R * 0.08} ${R * 0.08} 0 1 0 ${R * 0.06} ${R * 0.05}`}
            stroke={darken(color, 0.45)}
            strokeWidth={0.8}
            fill="none"
          />
        </G>
      ) : null}
    </G>
  );
}

function Tree({ s, ids, color }) {
  const trunkH = 14 + (s - 2) * 9;
  const trunkW = 3 + s * 1.1;
  const topY = BASE_Y - trunkH;
  const scale = 0.45 + s * 0.06;
  const blobs = [
    [0, -12, 30],
    [-24, 2, 24],
    [24, 2, 24],
    [-14, -28, 22],
    [16, -28, 22],
    [0, -40, 20],
    [-36, 14, 15],
    [36, 14, 15],
  ];
  const visible = Math.max(1, Math.min(s - 1, blobs.length));
  return (
    <G>
      {s >= 6 ? (
        <Path d={`M${CX - trunkW * 1.3} ${BASE_Y} Q ${CX - trunkW * 0.5} ${BASE_Y - 4} ${CX - trunkW * 0.5} ${BASE_Y - 10} L ${CX + trunkW * 0.5} ${BASE_Y - 10} Q ${CX + trunkW * 0.5} ${BASE_Y - 4} ${CX + trunkW * 1.3} ${BASE_Y} Z`} fill={`url(#trunk-${ids})`} />
      ) : null}
      <Path
        d={`M${CX - trunkW / 2} ${BASE_Y} L ${CX - trunkW * 0.32} ${topY} L ${CX + trunkW * 0.32} ${topY} L ${CX + trunkW / 2} ${BASE_Y} Z`}
        fill={`url(#trunk-${ids})`}
      />
      {s >= 4
        ? [
            [-1, 0.55, 18],
            [1, 0.7, 16],
            [-1, 0.85, 12],
          ]
            .slice(0, Math.min(s - 3, 3))
            .map(([side, at, len], i) => {
              const y = BASE_Y - trunkH * at;
              return (
                <Path
                  key={i}
                  d={`M${CX} ${y} Q ${CX + side * len * 0.5} ${y - len * 0.3} ${CX + side * len} ${y - len * 0.75}`}
                  stroke="#5B3F2A"
                  strokeWidth={Math.max(1.5, trunkW * 0.3)}
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })
        : null}
      <G transform={`translate(${CX} ${topY - 6 * scale}) scale(${scale})`}>
        {blobs.slice(0, visible).map(([dx, dy, r], i) => (
          <Circle key={`sh${i}`} cx={dx + 3} cy={dy + 5} r={r} fill={darken(color, 0.45)} opacity={0.5} />
        ))}
        {blobs.slice(0, visible).map(([dx, dy, r], i) => (
          <Circle key={`c${i}`} cx={dx} cy={dy} r={r} fill={`url(#canopy-${ids})`} />
        ))}
        {s >= 7
          ? blobs.slice(0, visible).map(([dx, dy, r], i) => (
              <Circle key={`h${i}`} cx={dx - r * 0.35} cy={dy - r * 0.4} r={r * 0.22} fill={lighten(color, 0.55)} opacity={0.35} />
            ))
          : null}
      </G>
    </G>
  );
}

function Cactus({ s, ids }) {
  const h = 20 + (s - 2) * 11;
  const w = 16 + s * 1.8;
  const x = CX - w / 2;
  const top = BASE_Y - h;
  const body = `M${x} ${BASE_Y} L${x} ${top + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${top + w / 2} L${x + w} ${BASE_Y} Z`;
  const armW = w * 0.52;
  const arm = (side, at, out, up) => {
    const y = BASE_Y - h * at;
    const sx = side < 0 ? x + 3 : x + w - 3;
    const ex = sx + side * out;
    return `M${sx} ${y} L${ex} ${y} L${ex} ${y - up}`;
  };
  return (
    <G>
      {s >= 5 ? <Path d={arm(-1, 0.42, 14 + s, 16 + s * 1.6)} stroke={`url(#bodyStroke-${ids})`} strokeWidth={armW} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
      {s >= 7 ? <Path d={arm(1, 0.58, 12 + s, 12 + s * 1.3)} stroke={`url(#bodyStroke-${ids})`} strokeWidth={armW * 0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
      <Path d={body} fill={`url(#body-${ids})`} />
      {[-0.28, 0, 0.28].map((f) => (
        <Path key={f} d={`M${CX + f * w} ${BASE_Y - 2} L${CX + f * w} ${top + w * 0.3}`} stroke="#1E4A2A" strokeWidth={0.9} opacity={0.35} />
      ))}
      {Array.from({ length: Math.floor(h / 9) }).map((_, i) =>
        [-0.28, 0, 0.28].map((f) => (
          <Path
            key={`${i}-${f}`}
            d={`M${CX + f * w} ${BASE_Y - 8 - i * 9} l${f < 0 ? -2.5 : f > 0 ? 2.5 : 0} -2`}
            stroke="#F6F2DC"
            strokeWidth={0.8}
            strokeLinecap="round"
          />
        ))
      )}
      {s >= 8 ? <SmallFlower x={CX} y={top + 1} r={2.4 + (s - 8) * 0.8} color="#F08CA8" center="#FFE08A" /> : null}
      {s >= 10 ? <SmallFlower x={CX - w / 2 - 14 - s} y={BASE_Y - h * 0.42 - 16 - s * 1.6} r={2.6} color="#F6A7C1" center="#FFE08A" /> : null}
    </G>
  );
}

function Tulip({ s, ids, color }) {
  const stemH = 22 + (s - 2) * 10;
  const topY = BASE_Y - stemH;
  const leafLen = 26 + s * 4.5;
  const R = 11 + (s - 6) * 2.8;
  const cup = (r) =>
    `M${-r} ${-r * 0.8} Q ${-r * 1.1} ${r} 0 ${r} Q ${r * 1.1} ${r} ${r} ${-r * 0.8} Q ${r * 0.4} ${-r * 0.1} 0 ${-r * 1.05} Q ${-r * 0.4} ${-r * 0.1} ${-r} ${-r * 0.8} Z`;
  return (
    <G>
      <Leaf x={CX - 2} y={BASE_Y} len={leafLen} wid={9 + s * 0.6} angle={-18} fill={`url(#leaf-${ids})`} rib={FOLIAGE.dark} />
      <Leaf x={CX + 2} y={BASE_Y} len={leafLen * 0.86} wid={8 + s * 0.5} angle={22} fill={`url(#leaf-${ids})`} rib={FOLIAGE.dark} />
      {s >= 6 ? <Leaf x={CX} y={BASE_Y} len={leafLen * 0.7} wid={7} angle={-40} fill={darken(FOLIAGE.base, 0.1)} /> : null}
      <Stem height={stemH} width={3.4} fill={`url(#stem-${ids})`} bend={2.5} />
      {s >= 4 && s <= 5 ? (
        <G transform={`translate(${CX} ${topY - 6})`}>
          <Path d="M0 -10 C 6 -6 6 4 0 7 C -6 4 -6 -6 0 -10 Z" fill={s === 5 ? `url(#petal-${ids})` : FOLIAGE.light} />
        </G>
      ) : null}
      {s >= 6 ? (
        <G transform={`translate(${CX} ${topY - R * 0.6})`}>
          <G transform="rotate(-24)">
            <Path d={cup(R * 0.86)} fill={darken(color, 0.22)} />
          </G>
          <G transform="rotate(24)">
            <Path d={cup(R * 0.86)} fill={darken(color, 0.16)} />
          </G>
          <Path d={cup(R)} fill={`url(#petal-${ids})`} />
          <Path d={`M0 ${R * 0.9} Q ${-R * 0.12} 0 0 ${-R * 0.85}`} stroke={darken(color, 0.25)} strokeWidth={0.8} fill="none" opacity={0.6} />
        </G>
      ) : null}
    </G>
  );
}

function CherryBlossom({ s, ids, color }) {
  const trunkH = 16 + (s - 2) * 8;
  const trunkW = 3 + s * 1.0;
  const topY = BASE_Y - trunkH;
  const branches = [
    [0.7, -1, 34, -50],
    [0.8, 1, 32, -45],
    [1.0, -1, 26, -70],
    [1.0, 1, 26, -70],
    [0.55, 1, 24, -30],
  ];
  const visible = Math.max(0, Math.min(s - 2, branches.length));
  const k = 0.5 + s * 0.05;
  const tips = branches.slice(0, visible).map(([at, side, len, ang]) => {
    const y0 = BASE_Y - trunkH * at;
    const rad = (ang * Math.PI) / 180;
    return { x0: CX, y0, x1: CX + side * Math.cos(rad) * -len * k * -1, y1: y0 + Math.sin(rad) * len * k };
  });
  const flowersPerTip = s >= 6 ? Math.min(2 + (s - 6) * 2, 9) : 0;
  return (
    <G>
      <Path
        d={`M${CX - trunkW / 2} ${BASE_Y} C ${CX - trunkW} ${BASE_Y - trunkH * 0.5} ${CX + trunkW * 0.4} ${BASE_Y - trunkH * 0.6} ${CX - trunkW * 0.15} ${topY} L ${CX + trunkW * 0.3} ${topY} C ${CX + trunkW} ${BASE_Y - trunkH * 0.55} ${CX} ${BASE_Y - trunkH * 0.4} ${CX + trunkW / 2} ${BASE_Y} Z`}
        fill={`url(#trunk-${ids})`}
      />
      {tips.map((t, i) => (
        <Path
          key={`b${i}`}
          d={`M${t.x0} ${t.y0} Q ${(t.x0 + t.x1) / 2} ${t.y0 - 4} ${t.x1} ${t.y1}`}
          stroke="#4A2E1E"
          strokeWidth={Math.max(1.2, trunkW * 0.32)}
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {s <= 5
        ? (tips.length ? tips : [{ x1: CX, y1: topY }]).map((t, i) => (
            <G key={`l${i}`}>
              <Leaf x={t.x1} y={t.y1} len={9 + s} wid={4.5} angle={-40} fill={`url(#leaf-${ids})`} />
              <Leaf x={t.x1} y={t.y1} len={9 + s} wid={4.5} angle={30} fill={`url(#leaf-${ids})`} />
              {s >= 4 ? <Circle cx={t.x1 + 2} cy={t.y1 - 6} r={2.2} fill={color} /> : null}
            </G>
          ))
        : null}
      {s >= 6
        ? tips.map((t, i) => (
            <G key={`cl${i}`}>
              <Circle cx={t.x1} cy={t.y1} r={8 + (s - 6) * 2.6} fill={`url(#blossomCloud-${ids})`} />
              {Array.from({ length: flowersPerTip }).map((_, j) => {
                const a = j * 2.4 + i;
                const r = 3 + (j % 3) * 3.2 + (s - 6);
                return (
                  <SmallFlower
                    key={j}
                    x={t.x1 + Math.cos(a) * r}
                    y={t.y1 + Math.sin(a) * r * 0.8}
                    r={1.9 + (s >= 9 ? 0.4 : 0)}
                    color={j % 2 ? lighten(color, 0.25) : color}
                    center={darken(color, 0.35)}
                  />
                );
              })}
            </G>
          ))
        : null}
    </G>
  );
}

const RENDERERS = { Sunflower, Rose, Tree, Cactus, Tulip, 'Cherry Blossom': CherryBlossom };

// Approximate top of the plant (0..200) — used by the scene to place
// effects such as water droplets and the masterpiece aura.
export const plantTopY = (type, stage) => {
  const s = clampStage(stage);
  if (s === 0) return BASE_Y - 12;
  if (s === 1) return BASE_Y - 30;
  const h = {
    Sunflower: 30 + (s - 2) * 13.5 + (s >= 6 ? 30 : 8),
    Rose: 26 + (s - 2) * 11 + (s >= 6 ? 24 : 8),
    Tree: 14 + (s - 2) * 9 + 60 * (0.45 + s * 0.06),
    Cactus: 20 + (s - 2) * 11,
    Tulip: 22 + (s - 2) * 10 + (s >= 6 ? 26 : 10),
    'Cherry Blossom': 16 + (s - 2) * 8 + 30,
  }[type] || 100;
  return Math.max(10, BASE_Y - h);
};

export default function PlantArt({ type, stage, color = '#7BC96F', size = 200, style }) {
  const s = clampStage(Math.floor(stage || 0));
  const ids = useMemo(() => `pa${(instance += 1)}`, []);
  const tint = color || '#7BC96F';
  const Renderer = RENDERERS[type] || Sunflower;

  const bodyColor = type === 'Cactus' ? mix(tint, '#3E8E4A', 0.45) : tint;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} style={style}>
      <Defs>
        <LinearGradient id={`leaf-${ids}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={FOLIAGE.light} />
          <Stop offset="0.55" stopColor={FOLIAGE.base} />
          <Stop offset="1" stopColor={FOLIAGE.dark} />
        </LinearGradient>
        <LinearGradient id={`stem-${ids}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7DBA5E" />
          <Stop offset="1" stopColor="#2F6B35" />
        </LinearGradient>
        <LinearGradient id={`petal-${ids}`} x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={darken(tint, 0.25)} />
          <Stop offset="0.6" stopColor={tint} />
          <Stop offset="1" stopColor={lighten(tint, 0.35)} />
        </LinearGradient>
        <RadialGradient id={`bloom-${ids}`} cx="0.4" cy="0.35" r="0.75">
          <Stop offset="0" stopColor={lighten(tint, 0.35)} />
          <Stop offset="0.6" stopColor={tint} />
          <Stop offset="1" stopColor={darken(tint, 0.35)} />
        </RadialGradient>
        <RadialGradient id={`disc-${ids}`} cx="0.4" cy="0.35" r="0.7">
          <Stop offset="0" stopColor="#8A5A2B" />
          <Stop offset="1" stopColor="#3A2210" />
        </RadialGradient>
        <RadialGradient id={`canopy-${ids}`} cx="0.35" cy="0.3" r="0.8">
          <Stop offset="0" stopColor={lighten(tint, 0.4)} />
          <Stop offset="0.55" stopColor={tint} />
          <Stop offset="1" stopColor={darken(tint, 0.4)} />
        </RadialGradient>
        <LinearGradient id={`trunk-${ids}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8B6244" />
          <Stop offset="0.5" stopColor="#5B3F2A" />
          <Stop offset="1" stopColor="#3B2817" />
        </LinearGradient>
        <LinearGradient id={`body-${ids}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={darken(bodyColor, 0.3)} />
          <Stop offset="0.35" stopColor={lighten(bodyColor, 0.2)} />
          <Stop offset="0.65" stopColor={bodyColor} />
          <Stop offset="1" stopColor={darken(bodyColor, 0.4)} />
        </LinearGradient>
        <LinearGradient id={`bodyStroke-${ids}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={lighten(bodyColor, 0.1)} />
          <Stop offset="1" stopColor={darken(bodyColor, 0.3)} />
        </LinearGradient>
        <RadialGradient id={`seed-${ids}`} cx="0.35" cy="0.35" r="0.8">
          <Stop offset="0" stopColor={mix('#C8A26B', tint, 0.25)} />
          <Stop offset="1" stopColor="#6B4A2A" />
        </RadialGradient>
        <RadialGradient id={`blossomCloud-${ids}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={lighten(tint, 0.3)} stopOpacity="0.85" />
          <Stop offset="1" stopColor={tint} stopOpacity="0.15" />
        </RadialGradient>
      </Defs>
      {s === 0 ? <Seed ids={ids} tint={tint} /> : s === 1 ? <Sprout ids={ids} type={type} /> : <Renderer s={s} ids={ids} color={tint} />}
    </Svg>
  );
}
