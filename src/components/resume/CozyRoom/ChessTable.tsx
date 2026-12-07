import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';

import { MATERIALS } from './palette';

type ChessPieceKind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

type PlacedPiece = {
  kind: ChessPieceKind;
  white: boolean;
  file: number;
  rank: number;
};

/** Reads the piece-placement field of a FEN into board coordinates. */
function parseFen(fen: string): PlacedPiece[] {
  const pieces: PlacedPiece[] = [];
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, index) => {
      const rank = 7 - index;
      let file = 0;
      for (const symbol of row) {
        const skip = Number(symbol);
        if (!Number.isNaN(skip)) {
          file += skip;
          continue;
        }
        pieces.push({
          kind: symbol.toLowerCase() as ChessPieceKind,
          white: symbol === symbol.toUpperCase(),
          file,
          rank,
        });
        file += 1;
      }
    });
  return pieces;
}

const SQUARE = 0.072;
const BOARD_Y = 0.648;

/** Small turned-looking piece, built from a base plus a silhouette top. */
function ChessPiece({ kind, white }: { kind: ChessPieceKind; white: boolean }) {
  const color = white ? MATERIALS.pieceLight : MATERIALS.pieceDark;
  const material = (
    <meshStandardMaterial color={color} roughness={0.45} metalness={0.05} />
  );

  return (
    <group>
      {/* Every piece shares the same little base */}
      <mesh position={[0, 0.008, 0]}>
        <cylinderGeometry args={[0.023, 0.026, 0.016, 12]} />
        {material}
      </mesh>

      {kind === 'p' && (
        <mesh position={[0, 0.032, 0]}>
          <sphereGeometry args={[0.016, 10, 10]} />
          {material}
        </mesh>
      )}

      {kind === 'r' && (
        <mesh position={[0, 0.034, 0]}>
          <boxGeometry args={[0.034, 0.036, 0.034]} />
          {material}
        </mesh>
      )}

      {kind === 'n' && (
        <mesh position={[0, 0.036, 0.004]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.02, 0.044, 0.03]} />
          {material}
        </mesh>
      )}

      {kind === 'b' && (
        <mesh position={[0, 0.04, 0]}>
          <coneGeometry args={[0.019, 0.052, 12]} />
          {material}
        </mesh>
      )}

      {kind === 'q' && (
        <>
          <mesh position={[0, 0.04, 0]}>
            <coneGeometry args={[0.021, 0.054, 12]} />
            {material}
          </mesh>
          <mesh position={[0, 0.072, 0]}>
            <sphereGeometry args={[0.013, 10, 10]} />
            {material}
          </mesh>
        </>
      )}

      {kind === 'k' && (
        <>
          <mesh position={[0, 0.042, 0]}>
            <cylinderGeometry args={[0.017, 0.021, 0.056, 12]} />
            {material}
          </mesh>
          <mesh position={[0, 0.078, 0]}>
            <boxGeometry args={[0.009, 0.026, 0.009]} />
            {material}
          </mesh>
          <mesh position={[0, 0.079, 0]}>
            <boxGeometry args={[0.022, 0.009, 0.009]} />
            {material}
          </mesh>
        </>
      )}
    </group>
  );
}

// Anderssen–Kieseritzky, London 1851 — "The Immortal Game" — after 21...Kd8,
// the moment before White plays 22.Qf6+. Deliberately unlabelled in the scene.
const IMMORTAL_GAME_FEN = 'r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1';

/**
 * A little side table with a chessboard mid-game on it. The position is
 * an unlabelled easter egg — Immortal Game, London 1851.
 */
export function ChessTable({ fen = IMMORTAL_GAME_FEN }: { fen?: string }) {
  const pieces = useMemo(() => parseFen(fen), [fen]);
  // Only the dark squares are drawn; the board slab is the light colour
  const darkSquares = useMemo(() => {
    const squares: Array<[number, number]> = [];
    for (let file = 0; file < 8; file++) {
      for (let rank = 0; rank < 8; rank++) {
        if ((file + rank) % 2 === 0) squares.push([file, rank]);
      }
    }
    return squares;
  }, []);

  const squarePosition = (file: number, rank: number) =>
    [(file - 3.5) * SQUARE, 0, (3.5 - rank) * SQUARE] as [
      number,
      number,
      number,
    ];

  const squaresRef = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = squaresRef.current;
    if (!mesh) return;
    const dummy = new Object3D();
    darkSquares.forEach(([file, rank], index) => {
      const [x, , z] = squarePosition(file, rank);
      dummy.position.set(x, 0.6505, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [darkSquares]);

  return (
    <group position={[3.45, 0, 2.25]}>
      {/* Round pedestal table */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.05, 24]} />
        <meshStandardMaterial color={MATERIALS.wood} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.55, 12]} />
        <meshStandardMaterial color={MATERIALS.woodDark} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.05, 16]} />
        <meshStandardMaterial color={MATERIALS.woodDark} roughness={0.7} />
      </mesh>

      {/* The board, set down a touch askew like a real one */}
      <group position={[0, 0, 0]} rotation={[0, 0.26, 0]}>
        <mesh position={[0, 0.637, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.026, 0.64]} />
          <meshStandardMaterial color={MATERIALS.boardLight} roughness={0.75} />
        </mesh>
        {/* Rim */}
        <mesh position={[0, 0.634, 0]}>
          <boxGeometry args={[0.66, 0.016, 0.66]} />
          <meshStandardMaterial color={MATERIALS.woodDark} roughness={0.7} />
        </mesh>
        <instancedMesh
          ref={squaresRef}
          args={[undefined, undefined, darkSquares.length]}
        >
          <boxGeometry args={[SQUARE, 0.003, SQUARE]} />
          <meshStandardMaterial color={MATERIALS.boardDark} roughness={0.8} />
        </instancedMesh>
        {pieces.map((piece) => {
          const [x, , z] = squarePosition(piece.file, piece.rank);
          return (
            <group
              key={`${piece.file}:${piece.rank}`}
              position={[x, BOARD_Y + 0.004, z]}
              rotation={[0, piece.white ? 0 : Math.PI, 0]}
            >
              <ChessPiece kind={piece.kind} white={piece.white} />
            </group>
          );
        })}
      </group>
    </group>
  );
}
