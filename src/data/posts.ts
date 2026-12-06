import { Post } from '../types/content';
import { EDITORIAL_ASSETS } from './assets';

export const POSTS: Post[] = [
  {
    slug: 'pso-fuzzy-logic-ems-fuel-cell-hev',
    title: 'Optimizing Fuzzy Logic Energy Management Systems for Fuel-Cell Hybrid Electric Vehicles',
    summary:
      'How Particle Swarm Optimization and Genetic Algorithms eliminate hand-tuned membership bottlenecks in Fuel-Cell/Battery HEVs—reducing hydrogen consumption while protecting stack durability.',
    kind: 'article',
    category: 'Engineering',
    tags: ['EMS', 'Fuzzy Logic', 'PSO', 'Fuel-Cell HEV'],
    publishedAt: '2026-11-18',
    readingTime: '9 min read',
    featured: true,
    coverImage: EDITORIAL_ASSETS.distributedSystems,
    coverCaption: 'Fig. 1 — Supervisory power-split between PEM fuel cell stack and traction battery pack.',
    coverGradient: 'from-slate-900 via-slate-800 to-blue-950',
    content: `
In a Fuel-Cell Hybrid Electric Vehicle (FCHEV), the Energy Management System (EMS) must continuously decide how to split traction power demand between the Proton Exchange Membrane Fuel Cell (PEMFC) and the auxiliary battery pack. A poorly calibrated split either starves the battery State of Charge (SoC) or forces the fuel cell through rapid load transients that accelerate membrane degradation.

Fuzzy Logic Inference Systems (FIS) are naturally suited for real-time supervisory vehicle control because they handle nonlinear powertrain dynamics without requiring an exact analytical model on the ECU. However, classical rule bases and triangular membership functions tuned purely by expert intuition rarely achieve global hydrogen optimality across diverse drive cycles.

## Why Expert-Tuned Membership Functions Plateau

When engineers design a Mamdani-type FIS manually—mapping \`Power_Demand\` and \`Battery_SoC\` to \`FC_Reference_Power\`—overlapping breakpoints quickly create coupled side effects. Adjusting a single shoulder threshold to stabilize SoC on an urban cycle (WLTP Low) often degrades efficiency on sustained highway gradients.

> [!NOTE]
> Metaheuristic tuning resolves this coupling offline. By parameterizing membership breakpoints as a bounded decision vector, Particle Swarm Optimization (PSO) and Genetic Algorithms (GA) explore the non-convex drive-cycle objective surface before any C code is generated for the microcontroller.

## Formulating the Multi-Objective Cost Function

To prevent the optimizer from minimizing hydrogen consumption simply by draining the battery to zero, the objective function must penalize terminal SoC drift alongside transient fuel-cell power slew rates:

\`\`\`matlab
function J = evaluateEmsFitness(params, driveCycle)
  % Update FIS membership breakpoints from PSO particle vector
  fis = applyParamsToFis('fchev_ems_base.fis', params);

  % Run closed-loop Simulink powertrain plant model
  simOut = sim('FCHEV_Plant_Model', 'StopTime', num2str(driveCycle.duration));

  h2_grams = simOut.H2_Consumption.Data(end);
  soc_err  = abs(simOut.SoC.Data(end) - driveCycle.socTarget);
  fc_slew  = mean(abs(diff(simOut.P_fc.Data)));

  % Weighted multi-objective penalty: H2 economy + charge sustainment + stack life
  J = h2_grams + 185.0 * (soc_err ^ 2) + 0.42 * fc_slew;
end
\`\`\`

Notice three practical details from validating these strategies in *International Journal of Hydrogen Energy* (2024) and *Sustainable Computing: Informatics and Systems* (2025):

1. **Quadratic SoC penalty** guarantees strict charge-sustaining behavior across repeated cycles rather than trading electrical energy for lower fuel figures.
2. **Slew-rate regularization** keeps the fuel-cell operating inside its high-efficiency flat band while delegating sharp acceleration spikes to the battery.
3. **Deterministic fixed-step discretization** ensures the resulting MATLAB Coder / C++ lookup table executes cleanly inside a 10 ms ECU control loop.

## Strategy Benchmark Across Drive Cycles

| Control Strategy | Hydrogen Economy | SoC Sustainment Drift | On-Target ECU Footprint |
| :--- | :--- | :--- | :--- |
| Rule-Based Thermostat | Baseline | ±3.8% | < 2 KB Flash |
| Manual Mamdani Fuzzy EMS | +6.4% improvement | ±1.9% | ~6 KB Flash |
| GA-Optimized Fuzzy EMS | +11.2% improvement | ±0.6% | ~6 KB Flash |
| PSO-Optimized Fuzzy EMS | +12.8% improvement | ±0.4% | ~6 KB Flash |

## Moving From Simulation to Embedded Deployment

Once offline PSO convergence stabilizes, exporting the tuned FIS into fixed-point or single-precision C structures allows seamless integration onto STM32 or dSPACE real-time targets. The runtime controller evaluates in microseconds, preserving the interpretability of linguistic fuzzy rules alongside optimization-grade efficiency.
`
  },
  {
    slug: 'dspace-scalexio-hil-bsfc-mapping',
    title: 'Real-Time Hardware-in-the-Loop Validation with dSPACE SCALEXIO and BSFC Mapping',
    summary:
      'Lessons from SVecLab on validating parallel hybrid vehicle Energy Management Systems using dSPACE ASM models, real-time step budgets, and empirical BSFC efficiency maps.',
    kind: 'article',
    category: 'Deep Dives',
    tags: ['dSPACE SCALEXIO', 'HIL', 'BSFC Map', 'Parallel HEV'],
    publishedAt: '2026-10-29',
    readingTime: '8 min read',
    featured: false,
    coverImage: EDITORIAL_ASSETS.edgeRendering,
    coverCaption: 'Fig. 2 — Real-time HIL loop linking the dSPACE ASM vehicle plant with the supervisory EMS controller.',
    coverGradient: 'from-zinc-900 via-slate-800 to-stone-900',
    content: `
Offline desktop simulations in Simulink prove whether an Energy Management System is mathematically sound, but they gloss over real-time execution jitter, CAN signal quantization, and sub-millisecond timing constraints. Hardware-in-the-Loop (HIL) testing on a dSPACE SCALEXIO platform bridges that gap before prototype vehicle integration.

During my visiting research work at the University of Sussex SVecLab facility, validating a Fuzzy Logic EMS against the dSPACE Automotive Simulation Models (ASM) parallel hybrid plant revealed how strongly empirical Brake-Specific Fuel Consumption (BSFC) mapping shapes real-world control outcomes.

## Structuring the Real-Time Step Budget

In a parallel HEV powertrain model, engine torque, electric motor assist, clutch engagement, and thermal sub-models execute inside deterministic fixed-step tasks. When the EMS controller runs at 10 ms alongside a 1 ms plant model, task overruns immediately invalidate experimental runs.

> [!TIP]
> Pre-compute 2D lookup tables for membership evaluation and BSFC interpolation whenever targeting real-time HIL processors. Avoiding dynamic memory allocation and iterative solvers inside the 1 ms interrupt task keeps worst-case execution time deterministic.

## Constructing an Accurate BSFC Efficiency Map

A BSFC map relates engine rotational speed (RPM) and brake torque (Nm) to fuel mass flow per unit of mechanical power produced (g/kWh). Rather than relying on idealized textbook contours, capturing steady-state sweeps directly from the real-time ASM testbench yields an empirical map that reflects transmission losses and accessory loads.

\`\`\`python
import numpy as np

def build_bsfc_grid(rpm_samples, torque_samples, fuel_rate_gps, power_kw):
    """
    Compute empirical Brake-Specific Fuel Consumption (g/kWh)
    over measured steady-state dSPACE SCALEXIO operating points.
    """
    # Avoid division by zero at idle or coasting points
    valid = power_kw > 1.5
    bsfc = np.full_like(power_kw, np.nan, dtype=np.float64)
    bsfc[valid] = (fuel_rate_gps[valid] * 3600.0) / power_kw[valid]

    # Identify optimal operating line (OOL) torque per speed bin
    unique_rpms = np.unique(np.round(rpm_samples[valid], -2))
    optimal_line = []
    for rpm in unique_rpms:
        mask = valid & (np.abs(rpm_samples - rpm) < 50.0)
        best_idx = np.nanargmin(bsfc[mask])
        optimal_line.append((rpm, torque_samples[mask][best_idx], bsfc[mask][best_idx]))

    return bsfc, optimal_line
\`\`\`

By extracting the Optimal Operating Line (OOL) from real-time simulation telemetry, the Fuzzy EMS can bias the internal combustion engine toward its minimum-BSFC island while utilizing the electric machine to absorb low-efficiency urban cruising regions.

## Offline Simulink vs. SCALEXIO Real-Time HIL

| Validation Dimension | Desktop Simulink | dSPACE SCALEXIO HIL |
| :--- | :--- | :--- |
| Execution Clock | Variable / Simulated Time | Hard Real-Time Wall Clock (1 ms) |
| Signal Fidelity | Double Precision Ideal | Quantized Bus & Sensor Noise |
| Solver Overrun Detection | Ignored Automatically | Flagged via Real-Time Watchdog |
| Control Benchmarking | Rapid Prototyping | Pre-ECU Production Confidence |

Real-time validation consistently exposes edge cases—such as gear-shift torque holes and regenerative braking cutoffs at high battery SoC—that offline plots smooth over.
`
  },
  {
    slug: 'zephyr-rtos-can-bus-telemetry-stm32',
    title: 'Deterministic CAN Bus Telemetry & Control Tasks in Zephyr RTOS',
    summary:
      'Step-by-step embedded C guide for configuring CAN frame filtering, zero-heap k_msgq queues, and prioritized control threads on STM32 targets using Zephyr RTOS.',
    kind: 'tutorial',
    category: 'Tutorials',
    tags: ['Zephyr RTOS', 'STM32', 'CAN Bus', 'Embedded C'],
    publishedAt: '2026-11-04',
    readingTime: '12 min read',
    featured: false,
    coverImage: EDITORIAL_ASSETS.typescriptEngine,
    coverCaption: 'Fig. 3 — Thread isolation and lock-free message queuing between CAN ISR callbacks and the EMS control task.',
    coverGradient: 'from-slate-800 via-zinc-900 to-neutral-950',
    difficulty: 'Intermediate',
    stack: ['C', 'Zephyr RTOS', 'STM32', 'CAN Bus'],
    series: {
      name: 'Embedded RTOS Systems',
      part: 1,
      total: 3
    },
    content: `
When an STM32 node acts as a supervisory Battery Management or Energy Management controller over a 500 kbps CAN bus, processing telemetry frames directly inside an interrupt service routine risks blocking critical PWM or ADC sampling deadlines.

In this tutorial, we build a clean, deterministic Zephyr RTOS pipeline using Devicetree bindings, hardware acceptance filters, and a statically allocated \`k_msgq\` ring buffer.

## Step 1: Define Static Queues and Telemetry Structures

Avoid \`malloc\` in safety-conscious embedded firmware. Allocate a fixed-size \`k_msgq\` aligned to 4-byte boundaries so the kernel can copy incoming CAN frames safely from interrupt context.

\`\`\`c
#include <zephyr/kernel.h>
#include <zephyr/device.h>
#include <zephyr/drivers/can.h>

struct bms_telemetry {
    uint16_t pack_voltage_mv;
    int16_t  pack_current_ma;
    uint8_t  soc_percent;
    uint8_t  max_temp_c;
};

/* Static message queue holding up to 16 decoded BMS telemetry frames */
K_MSGQ_DEFINE(bms_msgq, sizeof(struct bms_telemetry), 16, 4);

static const struct device *const can_dev = DEVICE_DT_GET(DT_CHOSEN(zephyr_canbus));
\`\`\`

## Step 2: Register a Hardware CAN Filter & Lightweight Callback

Rather than waking the CPU for every broadcast frame on the vehicle bus, attach a hardware \`can_filter\` matching only the BMS standard ID (\`0x210\`). Inside the callback, unpack bytes and push them into \`bms_msgq\` with \`K_NO_WAIT\`.

\`\`\`c
static void can_rx_callback(const struct device *dev, struct can_frame *frame, void *user_data)
{
    ARG_UNUSED(dev);
    ARG_UNUSED(user_data);

    if (frame->dlc < 6) {
        return;
    }

    struct bms_telemetry sample = {
        .pack_voltage_mv = ((uint16_t)frame->data[0] << 8) | frame->data[1],
        .pack_current_ma = (int16_t)(((uint16_t)frame->data[2] << 8) | frame->data[3]),
        .soc_percent     = frame->data[4],
        .max_temp_c      = frame->data[5],
    };

    /* Non-blocking push safe from ISR context */
    k_msgq_put(&bms_msgq, &sample, K_NO_WAIT);
}

int init_can_telemetry(void)
{
    if (!device_is_ready(can_dev)) {
        return -ENODEV;
    }

    const struct can_filter bms_filter = {
        .flags = 0U,
        .id    = 0x210U,
        .mask  = CAN_STD_ID_MASK
    };

    int ret = can_start(can_dev);
    if (ret != 0) {
        return ret;
    }

    return can_add_rx_filter(can_dev, can_rx_callback, NULL, &bms_filter);
}
\`\`\`

> [!TIP]
> Always use \`K_NO_WAIT\` when calling \`k_msgq_put\` inside a Zephyr CAN receive callback. Passing a blocking timeout from ISR context triggers a kernel assertion fault.

## Step 3: Execute the Supervisory Control Thread

Create a dedicated cooperative or preemptible thread with \`K_THREAD_DEFINE\` that blocks cleanly on \`k_msgq_get\` with a watchdog timeout—allowing the controller to enter a safe degraded state if CAN telemetry drops out.

\`\`\`c
static void ems_control_thread(void *p1, void *p2, void *p3)
{
    ARG_UNUSED(p1);
    ARG_UNUSED(p2);
    ARG_UNUSED(p3);

    struct bms_telemetry latest;

    while (1) {
        int err = k_msgq_get(&bms_msgq, &latest, K_MSEC(100));
        if (err == -EAGAIN) {
            /* Telemetry timeout: enforce safe fallback current limit */
            apply_safe_limp_home_limit();
            continue;
        }

        evaluate_power_split(latest.pack_voltage_mv, latest.soc_percent);
    }
}

K_THREAD_DEFINE(ems_tid, 2048, ems_control_thread, NULL, NULL, NULL, 5, 0, 0);
\`\`\`

## Architecture Checklist

| Component | Zephyr Primitive | Benefit |
| :--- | :--- | :--- |
| Memory Safety | \`K_MSGQ_DEFINE\` | Zero dynamic heap allocation |
| Bus Efficiency | \`can_add_rx_filter\` | Hardware-level ID filtering |
| Fault Tolerance | \`K_MSEC(100)\` timeout | Automatic limp-home fallback |
| Determinism | Static thread priority | Bounded control-loop latency |

In Part 2 of this series, we will connect this telemetry pipeline to a KiCad-designed STM32 CAN transceiver board and profile ISR-to-thread wake latency with logic analyzers.
`
  },
  {
    slug: 'quantized-edge-ai-esp32-freertos',
    title: 'Deploying Quantized Neural Estimators on ESP32 and ARM Cortex-M with FreeRTOS',
    summary:
      'Practical guide to running int8-quantized state-of-health and sensor fusion estimators inside statically allocated FreeRTOS tasks without starving Wi-Fi or I2C peripherals.',
    kind: 'tutorial',
    category: 'Tutorials',
    tags: ['Edge AI', 'FreeRTOS', 'ESP32', 'C++'],
    publishedAt: '2026-10-12',
    readingTime: '14 min read',
    featured: false,
    coverImage: EDITORIAL_ASSETS.wasmRuntime,
    coverCaption: 'Fig. 4 — Fixed-point int8 matrix kernels keep inference within a predictable millisecond budget on dual-core MCUs.',
    coverGradient: 'from-neutral-900 via-stone-900 to-slate-900',
    difficulty: 'Advanced',
    stack: ['C++', 'ESP32', 'FreeRTOS', 'Edge AI'],
    series: {
      name: 'Edge Intelligence',
      part: 2,
      total: 3
    },
    content: `
Running machine learning estimators directly on microcontrollers—such as estimating battery State of Health (SoH), classifying vibration anomalies, or filtering sensor drift—removes cloud round-trip latency and preserves operation in offline industrial environments.

Yet naively running floating-point matrix multiplications on an ESP32 or ARM Cortex-M inside the main loop stalls communication tasks and fragments SRAM.

## Step 1: Quantize Weights to Symmetric Int8 Fixed-Point

Post-training symmetric quantization maps 32-bit floating-point weights to signed 8-bit integers, cutting Flash footprint by 4x and enabling fast integer multiply-accumulate instructions.

\`\`\`cpp
#include <cstdint>
#include <algorithm>

struct QuantizedLayer {
    const int8_t* weights;
    const int32_t* bias;
    int32_t scale_multiplier;
    int shift;
    int in_dim;
    int out_dim;
};

void dense_relu_int8(
    const int8_t* input,
    int8_t* output,
    const QuantizedLayer& layer
) {
    for (int o = 0; o < layer.out_dim; ++o) {
        int32_t acc = layer.bias[o];
        const int8_t* row = &layer.weights[o * layer.in_dim];

        for (int i = 0; i < layer.in_dim; ++i) {
            acc += static_cast<int32_t>(input[i]) * static_cast<int32_t>(row[i]);
        }

        // Fixed-point rescaling + ReLU activation clamped to [0, 127]
        int32_t scaled = (acc * layer.scale_multiplier) >> layer.shift;
        scaled = std::clamp(scaled, static_cast<int32_t>(0), static_cast<int32_t>(127));
        output[o] = static_cast<int8_t>(scaled);
    }
}
\`\`\`

## Step 2: Pin Inference to a Statically Allocated FreeRTOS Task

On dual-core MCUs like the ESP32, isolate Edge AI inference on Core 1 at a lower priority than real-time sensor acquisition or Wi-Fi/ESP-IDF protocol stacks, and allocate its TCB and stack statically.

\`\`\`cpp
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

constexpr uint32_t kInferenceStackWords = 1024;
static StackType_t inference_stack[kInferenceStackWords];
static StaticTask_t inference_tcb;

void edge_ai_task(void* pvParameters) {
    TickType_t last_wake = xTaskGetTickCount();
    const TickType_t period = pdMS_TO_TICKS(50); // 20 Hz estimator

    for (;;) {
        run_quantized_estimator_step();
        vTaskDelayUntil(&last_wake, period);
    }
}

extern "C" void start_edge_estimator() {
    xTaskCreateStaticPinnedToCore(
        edge_ai_task,
        "edge_ai",
        kInferenceStackWords,
        nullptr,
        2, // Lower priority than CAN/SPI acquisition
        inference_stack,
        &inference_tcb,
        1  // Pin to App CPU core
    );
}
\`\`\`

> [!WARNING]
> Never omit \`vTaskDelayUntil\` or yielding waits inside a compute-heavy FreeRTOS task. A tight inference loop at high priority will starve the FreeRTOS IDLE task and trigger the Task Watchdog Timer (TWDT) reset.

## Precision vs. Resource Footprint

| Format | Model Flash Size | Inference Time (ESP32) | Estimator MAE |
| :--- | :--- | :--- | :--- |
| Float32 Baseline | 48.0 KB | 6.8 ms | 0.41% |
| Symmetric Int8 Quantized | 12.4 KB | 1.4 ms | 0.46% |

With a 4.8x speedup and deterministic stack bounds, quantized neural estimators coexist comfortably alongside PID/Fuzzy control loops and IoT telemetry stacks.
`
  },
  {
    slug: 'pso-fuzzy-ems-sustainable-computing-2025',
    title: 'Published: PSO-Tuned Fuzzy Logic EMS in Sustainable Computing (2025)',
    summary:
      'Summary of our 2025 journal publication in Sustainable Computing: Informatics and Systems demonstrating enhanced fuel-cell hybrid vehicle efficiency via Particle Swarm Optimization.',
    kind: 'news',
    category: 'Engineering',
    tags: ['Publication', 'FCHEV', 'PSO', 'Sustainable Computing'],
    publishedAt: '2026-11-28',
    readingTime: '3 min read',
    featured: false,
    externalUrl: 'https://doi.org/10.1016/j.suscom.2025.101239',
    sourceName: 'Sustainable Computing: Informatics and Systems',
    coverGradient: 'from-blue-950 via-slate-900 to-zinc-900',
    content: `
Our research paper, *"Particle Swarm Optimization of Fuzzy Logic-Based Energy Management System for Enhanced Efficiency in Fuel Cell Hybrid Electric Vehicles"*, is published in **Sustainable Computing: Informatics and Systems** (2025).

Building on earlier Genetic Algorithm optimization studies published in the *International Journal of Hydrogen Energy* (2024), this work investigates how swarm-based parameter tuning improves both hydrogen utilization and transient power-split smoothness under realistic driving profiles.

## Key Findings from the Study

1. **Higher convergence consistency:** PSO locates low-consumption fuzzy membership distributions in fewer simulation iterations compared to unguided manual tuning.
2. **Stack stress reduction:** Penalizing abrupt fuel-cell current slopes within the swarm fitness objective preserves steady stack operation while letting the battery absorb regenerative and acceleration peaks.
3. **Practical deployability:** Because the final artifact remains a compact fuzzy inference lookup, it transfers directly to embedded automotive controllers and MATLAB Coder workflows.

> [!NOTE]
> Read the full peer-reviewed paper via ScienceDirect / DOI: \`10.1016/j.suscom.2025.101239\`, or explore the open-source MATLAB tuning toolbox in \`Tuneable-Fuzzy-Logic\` on GitHub.
`
  },
  {
    slug: 'zephyr-rtos-safety-critical-edge-firmware',
    title: 'Why Zephyr RTOS Is Becoming the Baseline for Modern Embedded Firmware',
    summary:
      'Reflections after completing Zephyr RTOS Fundamentals: how Devicetree hardware decoupling and unified driver subsystems simplify moving firmware across STM32 and ESP32 boards.',
    kind: 'news',
    category: 'Opinion',
    tags: ['Zephyr RTOS', 'STM32', 'ESP32', 'Firmware'],
    publishedAt: '2026-11-11',
    readingTime: '4 min read',
    featured: false,
    externalUrl: 'https://docs.zephyrproject.org/',
    sourceName: 'Zephyr Project Ecosystem',
    coverGradient: 'from-stone-900 via-slate-900 to-neutral-950',
    content: `
For years, migrating embedded firmware from an STM32 Cortex-M controller to an ESP32 or Nordic SoC meant rewriting half the peripheral initialization layer around vendor-specific HALs. FreeRTOS solved task scheduling, yet left I2C, SPI, CAN, and flash storage abstractions up to each team.

**Zephyr RTOS** changes that equation by pairing a deterministic microkernel with Linux-inspired **Devicetree** overlays and Kconfig build configuration.

\`\`\`dts
/* Board overlay decoupling application logic from STM32 pin muxing */
&can1 {
    status = "okay";
    bus-speed = <500000>;
    pinctrl-0 = <&can1_rx_pa11 &can1_tx_pa12>;
    pinctrl-names = "default";
};
\`\`\`

## Why This Matters for R&D Prototypes

1. **Portable driver APIs:** Control algorithms written against Zephyr's \`can\`, \`adc\`, and \`pwm\` interfaces compile cleanly across multiple evaluation boards with only a \`.overlay\` file change.
2. **Built-in CI/CD readiness:** Integration with CMake, West, and Twister hardware/QEMU test runners brings software engineering rigor to firmware repositories.
3. **Predictable memory:** Static kernel objects (\`K_THREAD_DEFINE\`, \`K_MSGQ_DEFINE\`) enforce deterministic RAM budgets at link time.

FreeRTOS remains unbeatable for ultra-minimal single-chip applications, while Zephyr is rapidly establishing itself as the long-term foundation for connected, multi-protocol embedded platforms.
`
  }
];

export function getPostBySlug(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function getAdjacentPosts(slug: string): {
  prev: Post | null;
  next: Post | null;
} {
  const sorted = [...POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
  const idx = sorted.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx < sorted.length - 1 ? sorted[idx + 1] : null,
    next: idx > 0 ? sorted[idx - 1] : null
  };
}

export function formatPublishDate(isoDate: string): string {
  const date = new Date(isoDate + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function getPostUrl(post: Post): string {
  if (post.kind === 'tutorial') {
    return `/tutorials/${post.slug}`;
  }
  if (post.kind === 'article') {
    return `/blog/${post.slug}`;
  }
  return `/post/${post.slug}`;
}
