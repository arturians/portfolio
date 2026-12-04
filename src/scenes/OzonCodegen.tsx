import { motion, type MotionValue } from "motion/react";
import { Chip, Panel, Statement, useFall, useRamp, type SceneProps } from "./kit";

const PROTO = ["service Stock {", "  rpc Reserve(Request)", "      returns (Reply);", "}"];
const FLUENT = ["stock.Reserve()", '  .WithSku("A-17")', "  .Returns(Reserved);"];
const BOILERPLATE = [150, 120, 164, 96, 140, 158, 110, 150, 84, 132, 120];
const TEST = { x: 464, y: 96, w: 220, h: 248 };

function Line({ text, x, y, at, progress }: { text: string; x: number; y: number; at: number; progress: MotionValue<number> }) {
  const opacity = useRamp(progress, at, at + 0.03);
  return (
    <motion.text className="lbl code lbl--good" x={x} y={y} style={{ opacity }}>
      {text}
    </motion.text>
  );
}

export function OzonCodegen({ progress }: SceneProps) {
  const manual = useFall(progress, 0.36, 0.44);
  const generator = useRamp(progress, 0.4, 0.46);
  const wires = useRamp(progress, 0.44, 0.54);
  const everywhere = useRamp(progress, 0.7, 0.76);

  return (
    <Panel label="A gRPC definition on the left, an integration test on the right. First the test is full of hand-written mock setup; then a generator in the build turns the definition into a short fluent mocking API.">
      <Statement tone="bad" opacity={manual}>
        every mocked call is set up by hand, the same boilerplate each time
      </Statement>
      <Statement tone="good" opacity={useRamp(progress, 0.44, 0.5)}>
        the mocking API is generated from the gRPC definition at build time
      </Statement>

      <rect className="box" x={36} y={96} width={200} height={120} rx={12} />
      <text className="ttl" x={52} y={122}>
        Stock.proto
      </text>
      {PROTO.map((line, i) => (
        <text key={i} className="lbl code" x={52} y={148 + i * 17}>
          {line}
        </text>
      ))}

      <motion.g style={{ opacity: generator }}>
        <rect className="box" x={266} y={120} width={168} height={72} rx={12} />
        <rect className="edge edge--good" x={266} y={120} width={168} height={72} rx={12} />
        <text className="ttl" x={350} y={150} textAnchor="middle">
          generator
        </text>
        <text className="lbl lbl--dim lbl--mid" x={350} y={172}>
          build step · NuGet
        </text>
      </motion.g>
      <motion.path className="ln ln--good" d="M236 156H266" style={{ pathLength: wires, opacity: wires }} />
      <motion.path className="ln ln--good" d={`M434 156H${TEST.x}`} style={{ pathLength: wires, opacity: wires }} />

      <rect className="box" x={TEST.x} y={TEST.y} width={TEST.w} height={TEST.h} rx={12} />
      <text className="ttl" x={TEST.x + 16} y={TEST.y + 26}>
        integration test
      </text>
      <motion.g style={{ opacity: manual }}>
        {BOILERPLATE.map((w, i) => (
          <rect key={i} className="f-coral" x={TEST.x + 16} y={TEST.y + 44 + i * 17} width={w} height={7} rx={3.5} opacity={0.55} />
        ))}
        <text className="lbl lbl--bad" x={TEST.x + 16} y={TEST.y + TEST.h + 20}>
          hand-written mock setup
        </text>
      </motion.g>
      {FLUENT.map((line, i) => (
        <Line key={i} text={line} x={TEST.x + 16} y={TEST.y + 58 + i * 20} at={0.5 + i * 0.03} progress={progress} />
      ))}
      <motion.text className="lbl lbl--good" x={TEST.x + 16} y={TEST.y + TEST.h + 20} style={{ opacity: useRamp(progress, 0.6, 0.65) }}>
        the same mock, generated API
      </motion.text>

      <motion.g style={{ opacity: everywhere }}>
        <text className="lbl lbl--dim" x={36} y={404}>
          one generated API per gRPC service
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${36 + i * 166} 420)`}>
            <rect className="box" width={34} height={40} rx={4} />
            <path className="ln" d="M8 12H26M8 20H26M8 28H18" />
            <path className="ln ln--good" d="M42 20H70M64 15L70 20L64 25" />
            <rect className="chip chip--good" x={78} y={8} width={62} height={24} rx={12} />
            <text className="chip__text chip__text--good" x={109} y={24} textAnchor="middle">
              mocks
            </text>
          </g>
        ))}
      </motion.g>
      <Chip x={36} y={290} text="less boilerplate in every integration test" opacity={useRamp(progress, 0.8, 0.86)} />
    </Panel>
  );
}
