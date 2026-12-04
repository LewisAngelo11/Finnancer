type Point = { x: number; y: number };

/** Curva de Bézier cúbica: punto de inicio, dos puntos que la doblan y punto final. */
type Curve = [start: Point, bend1: Point, bend2: Point, end: Point];

type Branch = {
  stem: Curve;
  /** Hojas a los lados del tallo (además de la hoja de la punta). */
  sideLeaves: number;
  /** Largo de las hojas; hacia la punta se acortan un poco. */
  leafLength: number;
};

type CornerName = "top-left" | "top-right" | "bottom-left" | "bottom-right";

// Todo se dibuja como si fuera la esquina de arriba a la izquierda, que está en (0, 0).
// Las otras tres esquinas reutilizan el dibujo volteándolo.
const cornerSize = 300;
// Experimento: en `false` solo se dibujan los tallos. Ponlo en `true` para volver a ver las hojas.
const showLeaves = false;
const leafAngleFromStemInDegrees = 50;
const leafWidthComparedToLength = 0.42;

/** Ramita que nace de un punto del tallo `parent` (0 = inicio, 1 = final) y crece hacia `end`. */
function twigGrowingFrom(
  parent: Branch,
  progressOnParent: number,
  bend1: Point,
  bend2: Point,
  end: Point,
): Branch {
  return {
    stem: [pointOnCurve(parent.stem, progressOnParent), bend1, bend2, end],
    sideLeaves: 3,
    leafLength: 24,
  };
}

/** Diseño A: el tallo entra por el borde izquierdo y rodea la esquina por arriba. */
const mainStemA: Branch = {
  stem: [{ x: -30, y: 240 }, { x: 10, y: 110 }, { x: 80, y: 30 }, { x: 240, y: 18 }],
  sideLeaves: 7,
  leafLength: 34,
};
const twigA1 = twigGrowingFrom(mainStemA, 0.5, { x: 80, y: 130 }, { x: 130, y: 160 }, { x: 190, y: 165 });
const designA: Branch[] = [
  mainStemA,
  twigA1,
  // Baja pegada al borde, hacia adentro de la sección.
  twigGrowingFrom(mainStemA, 0.25, { x: 40, y: 170 }, { x: 75, y: 200 }, { x: 85, y: 255 }),
  // Se abre hacia la derecha, cerca del borde de arriba.
  twigGrowingFrom(mainStemA, 0.75, { x: 155, y: 65 }, { x: 190, y: 85 }, { x: 225, y: 85 }),
  // Ramita corta que sube hacia la esquina.
  twigGrowingFrom(mainStemA, 0.4, { x: 30, y: 80 }, { x: 28, y: 55 }, { x: 48, y: 32 }),
  // Ramita de una ramita: sale de A1 y baja.
  twigGrowingFrom(twigA1, 0.6, { x: 130, y: 175 }, { x: 125, y: 205 }, { x: 140, y: 235 }),
];

/** Diseño B: el tallo entra por arriba y baja haciendo una S pegado al borde izquierdo. */
const mainStemB: Branch = {
  stem: [{ x: 60, y: -30 }, { x: 30, y: 80 }, { x: 70, y: 170 }, { x: 30, y: 290 }],
  sideLeaves: 7,
  leafLength: 34,
};
const twigB1 = twigGrowingFrom(mainStemB, 0.4, { x: 100, y: 100 }, { x: 150, y: 130 }, { x: 185, y: 185 });
const designB: Branch[] = [
  mainStemB,
  twigB1,
  // Sale cerca de la esquina y se abre hacia la derecha.
  twigGrowingFrom(mainStemB, 0.2, { x: 80, y: 30 }, { x: 115, y: 45 }, { x: 150, y: 40 }),
  twigGrowingFrom(mainStemB, 0.65, { x: 85, y: 185 }, { x: 120, y: 215 }, { x: 135, y: 262 }),
  twigGrowingFrom(mainStemB, 0.9, { x: 65, y: 255 }, { x: 95, y: 270 }, { x: 125, y: 268 }),
  // Ramita de una ramita: sale de B1 y sube.
  twigGrowingFrom(twigB1, 0.55, { x: 140, y: 110 }, { x: 160, y: 95 }, { x: 185, y: 98 }),
];

/** Cada esquina usa un diseño y una forma de voltearlo; así no se ven todas iguales. */
const corners: Record<CornerName, { branches: Branch[]; flip: string }> = {
  "top-left": { branches: designA, flip: "" },
  "top-right": { branches: designB, flip: `translate(${cornerSize} 0) scale(-1 1)` },
  "bottom-left": { branches: designB, flip: `translate(0 ${cornerSize}) scale(1 -1)` },
  "bottom-right": { branches: designA, flip: `translate(${cornerSize} ${cornerSize}) scale(-1 -1)` },
};

function formatPoint(point: Point) {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}

/** Punto de la curva en `progress` (0 = inicio, 1 = final). */
function pointOnCurve([start, bend1, bend2, end]: Curve, progress: number): Point {
  const remaining = 1 - progress;
  const startWeight = remaining ** 3;
  const bend1Weight = 3 * remaining ** 2 * progress;
  const bend2Weight = 3 * remaining * progress ** 2;
  const endWeight = progress ** 3;

  return {
    x: startWeight * start.x + bend1Weight * bend1.x + bend2Weight * bend2.x + endWeight * end.x,
    y: startWeight * start.y + bend1Weight * bend1.y + bend2Weight * bend2.y + endWeight * end.y,
  };
}

/** Hacia dónde apunta la curva en ese punto, en grados. */
function directionOnCurveInDegrees([start, bend1, bend2, end]: Curve, progress: number) {
  const remaining = 1 - progress;
  const directionX =
    3 * remaining ** 2 * (bend1.x - start.x) +
    6 * remaining * progress * (bend2.x - bend1.x) +
    3 * progress ** 2 * (end.x - bend2.x);
  const directionY =
    3 * remaining ** 2 * (bend1.y - start.y) +
    6 * remaining * progress * (bend2.y - bend1.y) +
    3 * progress ** 2 * (end.y - bend2.y);

  return (Math.atan2(directionY, directionX) * 180) / Math.PI;
}

/**
 * Hoja en forma de almendra que nace en `origin` y apunta hacia `angleInDegrees`.
 * Se dibuja primero "de lado" (apuntando a la derecha) y luego se gira y se mueve.
 */
function buildLeafPath(origin: Point, angleInDegrees: number, length: number) {
  const width = length * leafWidthComparedToLength;
  const angleInRadians = (angleInDegrees * Math.PI) / 180;

  function toWorld(localX: number, localY: number): Point {
    return {
      x: origin.x + localX * Math.cos(angleInRadians) - localY * Math.sin(angleInRadians),
      y: origin.y + localX * Math.sin(angleInRadians) + localY * Math.cos(angleInRadians),
    };
  }

  const leafStart = toWorld(0, 0);
  const leafTip = toWorld(length, 0);
  const upperCurveA = toWorld(length * 0.25, -width);
  const upperCurveB = toWorld(length * 0.75, -width);
  const lowerCurveA = toWorld(length * 0.75, width);
  const lowerCurveB = toWorld(length * 0.25, width);

  return (
    `M${formatPoint(leafStart)} ` +
    `C${formatPoint(upperCurveA)} ${formatPoint(upperCurveB)} ${formatPoint(leafTip)} ` +
    `C${formatPoint(lowerCurveA)} ${formatPoint(lowerCurveB)} ${formatPoint(leafStart)} Z`
  );
}

/** Devuelve el tallo (una línea curva) y las hojas (formas rellenas) de una rama. */
function buildBranch(branch: Branch) {
  const [start, bend1, bend2, end] = branch.stem;
  const stemPath = `M${formatPoint(start)} C${formatPoint(bend1)} ${formatPoint(bend2)} ${formatPoint(end)}`;

  // Las hojas empiezan un poco después del inicio (esa parte suele quedar fuera de la sección).
  const firstLeafProgress = 0.15;
  const lastLeafProgress = 0.9;
  const leafPaths: string[] = [];

  for (let leafNumber = 0; leafNumber < branch.sideLeaves; leafNumber++) {
    const progressAlongStem =
      firstLeafProgress +
      ((lastLeafProgress - firstLeafProgress) * leafNumber) / (branch.sideLeaves - 1);
    const leafOrigin = pointOnCurve(branch.stem, progressAlongStem);
    const stemDirection = directionOnCurveInDegrees(branch.stem, progressAlongStem);
    const leafLength = branch.leafLength * (1 - 0.35 * progressAlongStem);

    // Las hojas se alternan: una hacia un lado y la siguiente hacia el otro.
    const side = leafNumber % 2 === 0 ? 1 : -1;
    leafPaths.push(
      buildLeafPath(leafOrigin, stemDirection + side * leafAngleFromStemInDegrees, leafLength),
    );
  }

  // Hoja final, en la punta y siguiendo la dirección del tallo.
  leafPaths.push(
    buildLeafPath(end, directionOnCurveInDegrees(branch.stem, 1), branch.leafLength * 0.7),
  );

  return { stemPath, leavesPath: leafPaths.join(" ") };
}

function buildBranches(branches: Branch[]) {
  const builtBranches = branches.map(buildBranch);
  return {
    stemPaths: builtBranches.map((branch) => branch.stemPath).join(" "),
    leavesPaths: builtBranches.map((branch) => branch.leavesPath).join(" "),
  };
}

const builtCorners = {
  "top-left": buildBranches(corners["top-left"].branches),
  "top-right": buildBranches(corners["top-right"].branches),
  "bottom-left": buildBranches(corners["bottom-left"].branches),
  "bottom-right": buildBranches(corners["bottom-right"].branches),
};

const cornerPositionClasses: Record<CornerName, string> = {
  "top-left": "top-0 left-0",
  "top-right": "top-0 right-0",
  "bottom-left": "bottom-0 left-0",
  "bottom-right": "bottom-0 right-0",
};

/**
 * Rama curva con hojas que rodea una esquina de la sección, muy sutil.
 * El contenedor debe tener `relative` y `overflow-hidden`.
 */
export function LeafBranches({ corner }: { corner: CornerName }) {
  const { stemPaths, leavesPaths } = builtCorners[corner];
  const isOnLeftSide = corner.endsWith("left");

  return (
    <div
      aria-hidden="true"
      className={`philosophy-branches pointer-events-none absolute z-0 h-48 w-48 lg:h-80 lg:w-80 ${
        isOnLeftSide ? "philosophy-branches-left" : "philosophy-branches-right"
      } ${cornerPositionClasses[corner]}`}
    >
      {/* La opacidad va en todo el SVG para que tallo y hojas se vean del mismo tono. */}
      <svg
        viewBox={`0 0 ${cornerSize} ${cornerSize}`}
        className="h-full w-full text-white opacity-[0.055]"
      >
        <g transform={corners[corner].flip}>
          <path
            d={stemPaths}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {showLeaves && <path d={leavesPaths} fill="currentColor" />}
        </g>
      </svg>
    </div>
  );
}
