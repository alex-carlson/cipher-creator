<script lang="ts">
    import PigpenSymbol from "./pigpen-symbol.svelte";

    let { alphabet }: { alphabet: string } = $props();

    const groups = [
        {
            label: "Undotted grid symbols",
            className: "grid-board",
            indices: Array.from({ length: 9 }, (_, i) => i),
        },
        {
            label: "Dotted grid symbols",
            className: "grid-board",
            indices: Array.from({ length: 9 }, (_, i) => i + 9),
        },
        {
            label: "Undotted cross symbols",
            className: "cross-board",
            indices: Array.from({ length: 4 }, (_, i) => i + 18),
        },
        {
            label: "Dotted cross symbols",
            className: "cross-board",
            indices: Array.from({ length: 4 }, (_, i) => i + 22),
        },
    ];
</script>

<div class="key-layout" role="group" aria-label="Pigpen symbol key">
    {#each groups as group}
        <div class={`symbol-board ${group.className}`} role="group" aria-label={group.label}>
            {#each group.indices as index}
                <div class="key-cell">
                    <PigpenSymbol {index} />
                    <span>{alphabet[index]?.toUpperCase()}</span>
                </div>
            {/each}
        </div>
    {/each}
</div>

<style>
    .key-layout {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 1.25rem;
    }

    .symbol-board {
        display: grid;
        flex: 0 1 11rem;
        aspect-ratio: 1;
        min-width: 8rem;
        max-width: 14rem;
        overflow: hidden;
    }

    .grid-board {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .cross-board {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr);
    }

    .cross-board .key-cell {
        grid-area: 1 / 1;
    }

    .key-cell {
        position: relative;
        display: grid;
        place-items: center;
        min-width: 0;
        min-height: 0;
    }

    .key-cell :global(svg) {
        position: absolute;
        inset: -11.5%;
        width: 123%;
        height: 123%;
        font-size: 1rem;
        overflow: visible;
    }

    .cross-board .key-cell :global(svg) {
        position: static;
        width: 100%;
        height: 100%;
    }

    .cross-board .key-cell :global(path) {
        stroke-width: 1;
    }

    .cross-board .key-cell :global(circle) {
        r: 0.8;
    }

    .cross-board .key-cell:nth-child(1) span {
        left: 50%;
        transform: translateX(-50%);
    }

    .cross-board .key-cell:nth-child(2) span {
        top: 50%;
        transform: translateY(-50%);
    }

    .cross-board .key-cell:nth-child(3) span {
        top: 50%;
        right: 0.2rem;
        left: auto;
        transform: translateY(-50%);
    }

    .cross-board .key-cell:nth-child(4) span {
        top: auto;
        bottom: 0.1rem;
        left: 50%;
        transform: translateX(-50%);
    }

    .key-cell span {
        position: absolute;
        top: 0.1rem;
        left: 0.2rem;
        z-index: 1;
        font-size: 1.2rem;
        font-weight: 700;
        line-height: 1;
    }
</style>
