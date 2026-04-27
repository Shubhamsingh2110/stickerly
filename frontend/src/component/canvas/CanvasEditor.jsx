import { useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';

const stickerLibrary = ['🌼', '🐸', '❤️', '☕', '⭐', '🍒', '☁️', '✨'];

const MIN_ITEM_SIZE = 60;
const MAX_ITEM_SIZE = 360;
const A4_PX_WIDTH = 2480;
const A4_PX_HEIGHT = 3508;

function createStickerItem(kind, x = 50, y = 50, size = 96) {
  return {
    id: `${kind}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    kind,
    type: 'sticker',
    x,
    y,
    size,
  };
}

function createImageItem(src, name, x = 50, y = 50, size = 140) {
  return {
    id: `image-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: 'image',
    src,
    name,
    x,
    y,
    size,
    crop: {
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    },
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function renderSheetToA4(items, displayWidth, displayHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = A4_PX_WIDTH;
  canvas.height = A4_PX_HEIGHT;
  const context = canvas.getContext('2d');

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const scaleX = canvas.width / displayWidth;
  const scaleY = canvas.height / displayHeight;

  for (const item of items) {
    const x = item.x * scaleX;
    const y = item.y * scaleY;
    const size = item.size * scaleX;

    if (item.type === 'sticker') {
      context.font = `${Math.round(size * 0.72)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(item.kind, x + size / 2, y + size / 2);
      continue;
    }

    const image = await loadImage(item.src);
    const crop = item.crop ?? { zoom: 1, offsetX: 0, offsetY: 0 };
    const zoom = Math.max(1, crop.zoom);
    const coverScale = Math.max(size / image.width, size / image.height);
    const drawW = image.width * coverScale * zoom;
    const drawH = image.height * coverScale * zoom;
    const offsetX = crop.offsetX * scaleX;
    const offsetY = crop.offsetY * scaleY;

    context.save();
    context.beginPath();
    context.rect(x, y, size, size);
    context.clip();
    context.drawImage(
      image,
      x + size / 2 - drawW / 2 + offsetX,
      y + size / 2 - drawH / 2 + offsetY,
      drawW,
      drawH,
    );
    context.restore();
  }

  return canvas;
}

function CanvasEditor({ onBack }) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const dragStateRef = useRef(null);
  const [pages, setPages] = useState([[]]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [fullPreviewSrc, setFullPreviewSrc] = useState(null);
  const [fullPreviewIndex, setFullPreviewIndex] = useState(null);
  const [isFullPreviewLoading, setIsFullPreviewLoading] = useState(false);

  const activeItems = pages[activePageIndex] ?? [];

  const selectedItem = useMemo(() => activeItems.find((item) => item.id === selectedId) ?? null, [activeItems, selectedId]);

  const getCanvasBounds = () => canvasRef.current?.getBoundingClientRect() ?? null;

  const setActiveItems = (updater) => {
    setPages((currentPages) => currentPages.map((pageItems, index) => {
      if (index !== activePageIndex) {
        return pageItems;
      }

      return typeof updater === 'function' ? updater(pageItems) : updater;
    }));
  };

  const clampPosition = (nextX, nextY, nextSize) => {
    const bounds = getCanvasBounds();
    if (!bounds) {
      return { x: nextX, y: nextY };
    }

    const maxX = Math.max(0, bounds.width - nextSize);
    const maxY = Math.max(0, bounds.height - nextSize);

    return {
      x: Math.min(Math.max(0, nextX), maxX),
      y: Math.min(Math.max(0, nextY), maxY),
    };
  };

  const clampSize = (item, nextSize) => {
    const bounds = getCanvasBounds();
    if (!bounds) {
      return Math.max(MIN_ITEM_SIZE, Math.min(MAX_ITEM_SIZE, nextSize));
    }

    const maxSizeX = bounds.width - item.x;
    const maxSizeY = bounds.height - item.y;
    const maxSize = Math.min(MAX_ITEM_SIZE, Math.max(MIN_ITEM_SIZE, Math.min(maxSizeX, maxSizeY)));
    return Math.max(MIN_ITEM_SIZE, Math.min(maxSize, nextSize));
  };

  const updateItem = (id, patch) => {
    setActiveItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const updateSelectedItem = (patch) => {
    if (!selectedId) {
      return;
    }

    updateItem(selectedId, patch);
  };

  const addSticker = (sticker, pageX, pageY) => {
    const bounds = getCanvasBounds();
    const defaultX = bounds ? bounds.width / 2 - 48 : 50;
    const defaultY = bounds ? bounds.height / 2 - 48 : 50;

    const point = pageX != null && pageY != null && bounds
      ? clampPosition(pageX - bounds.left - 48, pageY - bounds.top - 48, 96)
      : { x: defaultX, y: defaultY };

    const nextItem = createStickerItem(sticker, point.x, point.y);
    setActiveItems((current) => [...current, nextItem]);
    setSelectedId(nextItem.id);
  };

  const addImage = (src, name) => {
    const bounds = getCanvasBounds();
    const center = bounds ? { x: bounds.width / 2 - 70, y: bounds.height / 2 - 70 } : { x: 50, y: 50 };
    const nextItem = createImageItem(src, name, center.x, center.y);
    setActiveItems((current) => [...current, nextItem]);
    setSelectedId(nextItem.id);
  };

  const handleAddSheet = () => {
    setPages((current) => [...current, []]);
    setActivePageIndex(pages.length);
    setSelectedId(null);
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addImage(reader.result, file.name);
      }
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handlePaletteDragStart = (event, sticker) => {
    event.dataTransfer.setData('application/x-sticker', sticker);
    event.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const sticker = event.dataTransfer.getData('application/x-sticker');
    const bounds = getCanvasBounds();

    if (!bounds) {
      return;
    }

    const dropX = event.clientX - bounds.left;
    const dropY = event.clientY - bounds.top;

    if (sticker) {
      const point = clampPosition(dropX - 48, dropY - 48, 96);
      const nextItem = createStickerItem(sticker, point.x, point.y);
      setActiveItems((current) => [...current, nextItem]);
      setSelectedId(nextItem.id);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleItemMovePointerDown = (event, item) => {
    event.preventDefault();
    setSelectedId(item.id);

    const bounds = getCanvasBounds();
    if (!bounds) {
      return;
    }

    const pointerX = event.clientX - bounds.left;
    const pointerY = event.clientY - bounds.top;
    dragStateRef.current = {
      mode: 'move',
      id: item.id,
      offsetX: pointerX - item.x,
      offsetY: pointerY - item.y,
    };

    const onMove = (moveEvent) => {
      const activeDrag = dragStateRef.current;
      if (!activeDrag || activeDrag.id !== item.id || activeDrag.mode !== 'move') {
        return;
      }

      const nextX = moveEvent.clientX - bounds.left - activeDrag.offsetX;
      const nextY = moveEvent.clientY - bounds.top - activeDrag.offsetY;
      const clamped = clampPosition(nextX, nextY, item.size);
      updateItem(activeDrag.id, clamped);
    };

    const onUp = () => {
      dragStateRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleResizePointerDown = (event, item) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedId(item.id);

    const startX = event.clientX;
    const startY = event.clientY;
    const startSize = item.size;

    dragStateRef.current = {
      mode: 'resize',
      id: item.id,
    };

    const onMove = (moveEvent) => {
      const activeDrag = dragStateRef.current;
      if (!activeDrag || activeDrag.id !== item.id || activeDrag.mode !== 'resize') {
        return;
      }

      const delta = Math.max(moveEvent.clientX - startX, moveEvent.clientY - startY);
      const nextSize = clampSize(item, startSize + delta);
      updateItem(activeDrag.id, { size: nextSize });
    };

    const onUp = () => {
      dragStateRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleDeleteSelected = () => {
    setActiveItems((current) => current.filter((item) => item.id !== selectedId));
    setSelectedId(null);
  };

  const handleCropChange = (field, value) => {
    if (!selectedItem || selectedItem.type !== 'image') {
      return;
    }

    updateSelectedItem({
      crop: {
        ...selectedItem.crop,
        [field]: value,
      },
    });
  };

  const handleDownloadPdf = async () => {
    const bounds = getCanvasBounds();
    if (!bounds) {
      return;
    }

    setIsExporting(true);

    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      for (let index = 0; index < pages.length; index += 1) {
        const pageItems = pages[index];
        const sheetCanvas = await renderSheetToA4(pageItems, bounds.width, bounds.height);
        const imageData = sheetCanvas.toDataURL('image/png');

        if (index > 0) {
          pdf.addPage('a4', 'portrait');
        }

        pdf.addImage(imageData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
      }

      pdf.save('stickerly-a4-sheets.pdf');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f4ef] text-slate-800">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.92),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.9),rgba(247,244,239,0.2))]" />
      <div className="relative flex min-h-screen flex-col">
        <header className="flex items-center justify-between border-b border-slate-200/80 bg-white/70 px-5 py-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 text-lg text-white shadow-[0_8px_30px_rgba(255,85,70,0.42)]">
              ✿
            </span>
            <div>
              <p className="font-heading text-2xl font-bold text-slate-900">Stickerfy Canvas</p>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">A4 design workspace</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Back to home
          </button>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[220px_minmax(0,1fr)_300px] lg:p-5">
          <aside className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Tools</p>
            <div className="mt-4 space-y-3">
              <button className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-rose-50 px-4 py-3 text-left text-sm font-semibold text-slate-800 transition-colors hover:bg-rose-100">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg shadow-sm">🌼</span>
                Sticker
              </button>
              <button
                type="button"
                onClick={openFilePicker}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg shadow-sm">⬆</span>
                Upload
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </div>

            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Sticker options</p>
              <div className="mt-3 grid grid-cols-4 gap-2 text-lg">
                {stickerLibrary.map((sticker) => (
                  <button
                    key={sticker}
                    draggable
                    onDragStart={(event) => handlePaletteDragStart(event, sticker)}
                    onClick={() => addSticker(sticker)}
                    className="flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-[0_8px_16px_rgba(15,23,42,0.05)]"
                  >
                    {sticker}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-3 text-xs leading-5 text-slate-500">
              Start with an empty sheet, then drag stickers or upload images into the canvas.
            </div>
          </aside>

          <section className="flex min-h-0 items-center justify-center rounded-[28px] border border-slate-200 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.9),rgba(246,243,236,0.95))] p-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
            <div className="w-full max-w-[760px] rounded-[34px] border border-slate-200 bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
              <div className="mb-3 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">A4 Canvas</p>
                  <p className="text-xs text-slate-500">Empty sheet with drag, resize, and crop controls</p>
                </div>
                <div className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  210mm x 297mm
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Sheet {activePageIndex + 1} of {pages.length}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePageIndex((current) => Math.max(0, current - 1));
                      setSelectedId(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePageIndex((current) => Math.min(pages.length - 1, current + 1));
                      setSelectedId(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSheet}
                    className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
                  >
                    + Add sheet
                  </button>
                </div>
              </div>

              <div
                ref={canvasRef}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="relative mx-auto aspect-[210/297] max-h-[72vh] w-full max-w-[530px] overflow-hidden rounded-[24px] border border-dashed border-slate-300 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.06)]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(15,23,42,0.025)_1px,transparent_1px)] bg-[length:12px_12px]" />

                {activeItems.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-sm font-semibold text-slate-500">
                    Empty A4 sheet. Drop stickers or upload artwork here.
                  </div>
                ) : null}

                {activeItems.map((item) => {
                  const isSelected = item.id === selectedId;
                  const isImage = item.type === 'image';

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onMouseDown={(event) => handleItemMovePointerDown(event, item)}
                      onClick={() => setSelectedId(item.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Delete' || event.key === 'Backspace') {
                          handleDeleteSelected();
                        }
                      }}
                      className={`group absolute select-none rounded-2xl border-2 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.12)] ${
                        isSelected ? 'border-rose-400 ring-4 ring-rose-100' : 'border-transparent'
                      }`}
                      style={{ left: item.x, top: item.y, width: item.size, height: item.size, touchAction: 'none' }}
                    >
                      {isImage ? (
                        <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-slate-100">
                          <img
                            src={item.src}
                            alt={item.name}
                            className="absolute left-1/2 top-1/2 h-full w-full max-w-none select-none object-cover"
                            draggable={false}
                            style={{
                              transform: `translate(-50%, -50%) translate(${item.crop.offsetX}px, ${item.crop.offsetY}px) scale(${item.crop.zoom})`,
                            }}
                          />
                        </div>
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-4xl">{item.kind}</span>
                      )}

                      {isSelected ? (
                        <>
                          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-600 shadow-sm">
                            {item.type === 'image' ? 'Image' : 'Sticker'}
                          </span>
                          <button
                            type="button"
                            onMouseDown={(event) => handleResizePointerDown(event, item)}
                            className="absolute bottom-1 right-1 flex h-5 w-5 cursor-se-resize items-center justify-center rounded-full bg-white text-[10px] font-bold text-slate-700 shadow-sm"
                          >
                            ↘
                          </button>
                        </>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Sheet size</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">A4 only</p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Fixed
              </span>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500" htmlFor="canvas-quantity">
                Quantity
              </label>
              <input
                id="canvas-quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value) || 1)}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
              />
              <p className="mt-2 text-xs text-slate-500">Selected sheets: {quantity}</p>
            </div>

            {selectedItem ? (
              <div className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Selected item</p>
                  <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800">
                    {selectedItem.type === 'sticker' ? 'Sticker' : selectedItem.name}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500" htmlFor="selected-size">
                    Size
                  </label>
                  <input
                    id="selected-size"
                    type="range"
                    min={MIN_ITEM_SIZE}
                    max={MAX_ITEM_SIZE}
                    value={selectedItem.size}
                    onChange={(event) => updateSelectedItem({ size: Number(event.target.value) })}
                    className="mt-2 w-full"
                  />
                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>Smaller</span>
                    <span>{selectedItem.size}px</span>
                    <span>Larger</span>
                  </div>
                </div>

                {selectedItem.type === 'image' ? (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                      <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500" htmlFor="image-zoom">
                        Crop / Zoom
                      </label>
                      <input
                        id="image-zoom"
                        type="range"
                        min="1"
                        max="2.5"
                        step="0.01"
                        value={selectedItem.crop.zoom}
                        onChange={(event) => handleCropChange('zoom', Number(event.target.value))}
                        className="mt-2 w-full"
                      />
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                      <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500" htmlFor="image-offset-x">
                        Crop X
                      </label>
                      <input
                        id="image-offset-x"
                        type="range"
                        min="-120"
                        max="120"
                        step="1"
                        value={selectedItem.crop.offsetX}
                        onChange={(event) => handleCropChange('offsetX', Number(event.target.value))}
                        className="mt-2 w-full"
                      />

                      <label className="mt-3 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500" htmlFor="image-offset-y">
                        Crop Y
                      </label>
                      <input
                        id="image-offset-y"
                        type="range"
                        min="-120"
                        max="120"
                        step="1"
                        value={selectedItem.crop.offsetY}
                        onChange={(event) => handleCropChange('offsetY', Number(event.target.value))}
                        className="mt-2 w-full"
                      />
                    </div>
                  </>
                ) : null}

                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  Delete selected
                </button>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Select an item to resize or crop it.
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="mt-5 w-full rounded-2xl bg-gradient-to-r from-rose-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(255,96,72,0.36)] transition-transform hover:-translate-y-0.5"
            >
              Checkout
            </button>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Add multiple A4 sheets, preview all on checkout, then download a single multi-page PDF.
            </p>
          </aside>
        </div>

        {isCheckoutOpen ? (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-3xl font-bold text-slate-900">Checkout Preview</h2>
                  <p className="text-sm text-slate-500">A4 preview of all sheets before download</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {pages.map((pageItems, pageIndex) => (
                  <div key={`preview-${pageIndex}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Sheet {pageIndex + 1}</p>
                    <div className="relative mx-auto aspect-[210/297] w-full max-w-[240px] overflow-hidden rounded-xl border border-slate-300 bg-white">
                      {pageItems.map((item) => (
                        <div
                          key={item.id}
                          className="absolute overflow-hidden rounded-lg"
                          style={{ left: item.x, top: item.y, width: item.size, height: item.size }}
                        >
                          {item.type === 'sticker' ? (
                            <span className="flex h-full w-full items-center justify-center text-2xl">{item.kind}</span>
                          ) : (
                            <img
                              src={item.src}
                              alt={item.name}
                              className="absolute left-1/2 top-1/2 h-full w-full max-w-none object-cover"
                              style={{
                                transform: `translate(-50%, -50%) translate(${item.crop.offsetX}px, ${item.crop.offsetY}px) scale(${item.crop.zoom})`,
                              }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const bounds = getCanvasBounds();
                          if (!bounds) return;
                          try {
                            setIsFullPreviewLoading(true);
                            const sheetCanvas = await renderSheetToA4(pageItems, bounds.width, bounds.height);
                            setFullPreviewSrc(sheetCanvas.toDataURL('image/png'));
                            setFullPreviewIndex(pageIndex);
                          } finally {
                            setIsFullPreviewLoading(false);
                          }
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        {isFullPreviewLoading && fullPreviewIndex === pageIndex ? 'Rendering...' : 'Open full A4 preview'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const bounds = getCanvasBounds();
                          if (!bounds) return;
                          const sheetCanvas = await renderSheetToA4(pageItems, bounds.width, bounds.height);
                          const url = sheetCanvas.toDataURL('image/png');
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `sheet-${pageIndex + 1}.png`;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        Download PNG
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Back to editor
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isExporting}
                  className="rounded-xl bg-gradient-to-r from-rose-500 to-orange-400 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isExporting ? 'Preparing PDF...' : 'Download A4 PDF'}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {fullPreviewSrc ? (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4">
            <div className="max-h-[94vh] w-full max-w-[960px] overflow-auto rounded-2xl bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Full A4 Preview — Sheet {fullPreviewIndex + 1}</h3>
                <div className="flex items-center gap-2">
                  <a
                    href={fullPreviewSrc}
                    download={`sheet-${fullPreviewIndex + 1}.png`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Download PNG
                  </a>
                  <button
                    type="button"
                    onClick={() => setFullPreviewSrc(null)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <img
                  src={fullPreviewSrc}
                  alt={`Sheet ${fullPreviewIndex + 1} full preview`}
                  style={{ width: 'auto', maxWidth: '100%', height: 'auto', maxHeight: '80vh' }}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default CanvasEditor;
