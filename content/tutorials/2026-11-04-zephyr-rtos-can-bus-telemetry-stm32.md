---
title: "Deterministic CAN Bus Telemetry & Control Tasks in Zephyr RTOS"
slug: zephyr-rtos-can-bus-telemetry-stm32
summary: "Step-by-step embedded C guide for configuring CAN frame filtering, zero-heap k_msgq queues, and prioritized control threads on STM32 targets using Zephyr RTOS."
date: 2026-11-04
category: Tutorials
tags:
  - Zephyr RTOS
  - STM32
  - CAN Bus
  - Embedded C
readingTime: 12 min read
featured: false
coverImage: typescriptEngine
coverCaption: "Fig. 3 — Thread isolation and lock-free message queuing between CAN ISR callbacks and the EMS control task."
coverGradient: from-slate-800 via-zinc-900 to-neutral-950
difficulty: Intermediate
stack:
  - C
  - Zephyr RTOS
  - STM32
  - CAN Bus
series:
  name: Embedded RTOS Systems
  part: 1
  total: 3
draft: false
---

When an STM32 node acts as a supervisory Battery Management or Energy Management controller over a 500 kbps CAN bus, processing telemetry frames directly inside an interrupt service routine risks blocking critical PWM or ADC sampling deadlines.

In this tutorial, we build a clean, deterministic Zephyr RTOS pipeline using Devicetree bindings, hardware acceptance filters, and a statically allocated `k_msgq` ring buffer.

## Step 1: Define Static Queues and Telemetry Structures

Avoid `malloc` in safety-conscious embedded firmware. Allocate a fixed-size `k_msgq` aligned to 4-byte boundaries so the kernel can copy incoming CAN frames safely from interrupt context.

```c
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
```

## Step 2: Register a Hardware CAN Filter & Lightweight Callback

Rather than waking the CPU for every broadcast frame on the vehicle bus, attach a hardware `can_filter` matching only the BMS standard ID (`0x210`). Inside the callback, unpack bytes and push them into `bms_msgq` with `K_NO_WAIT`.

```c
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
```

> [!TIP]
> Always use `K_NO_WAIT` when calling `k_msgq_put` inside a Zephyr CAN receive callback. Passing a blocking timeout from ISR context triggers a kernel assertion fault.

## Step 3: Execute the Supervisory Control Thread

Create a dedicated cooperative or preemptible thread with `K_THREAD_DEFINE` that blocks cleanly on `k_msgq_get` with a watchdog timeout—allowing the controller to enter a safe degraded state if CAN telemetry drops out.

```c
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
```

## Architecture Checklist

| Component | Zephyr Primitive | Benefit |
| :--- | :--- | :--- |
| Memory Safety | `K_MSGQ_DEFINE` | Zero dynamic heap allocation |
| Bus Efficiency | `can_add_rx_filter` | Hardware-level ID filtering |
| Fault Tolerance | `K_MSEC(100)` timeout | Automatic limp-home fallback |
| Determinism | Static thread priority | Bounded control-loop latency |

In Part 2 of this series, we will connect this telemetry pipeline to a KiCad-designed STM32 CAN transceiver board and profile ISR-to-thread wake latency with logic analyzers.
