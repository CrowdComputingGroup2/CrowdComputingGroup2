
export function setupImageSelection(imgbox, image, onSelectionComplete) {
    let drawingEnabled = false;
    let isDragging = false;
    let startPoint = null;
    let selectedRegion = null;
    let suppressNextClick = false;

    const overlay = document.createElement("div");
    overlay.id = "imageSelectionLayer";
    imgbox.appendChild(overlay);
    imgbox.style.position = "relative";
    image.draggable = false;

    function getPosition(event) {
        const rect = image.getBoundingClientRect();
        return {
            x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
            y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
        };
    }

    function drawRectangle(region) {
        const imageRect = image.getBoundingClientRect();
        const boxRect = imgbox.getBoundingClientRect();

        overlay.style.left = `${imageRect.left - boxRect.left}px`;
        overlay.style.top = `${imageRect.top - boxRect.top}px`;
        overlay.style.width = `${imageRect.width}px`;
        overlay.style.height = `${imageRect.height}px`;
        overlay.innerHTML = "";

        if (!region) return;

        const rectangle = document.createElement("div");
        rectangle.className = "image-selection-rect";

        rectangle.style.left = `${region.x * 100}%`;
        rectangle.style.top = `${region.y * 100}%`;
        rectangle.style.width = `${region.width * 100}%`;
        rectangle.style.height = `${region.height * 100}%`;

        overlay.appendChild(rectangle);
    }

    image.addEventListener("pointerdown", event => {
        if (!drawingEnabled) return;

        event.preventDefault();
        image.setPointerCapture(event.pointerId);

        isDragging = true;
        startPoint = getPosition(event);
        selectedRegion = null;

        drawRectangle({
            x: startPoint.x,
            y: startPoint.y,
            width: 0,
            height: 0
        });
    });

    image.addEventListener("pointermove", event => {
        if (!drawingEnabled || !isDragging) return;
        const current = getPosition(event);

        selectedRegion = {
            x: Math.min(startPoint.x, current.x),
            y: Math.min(startPoint.y, current.y),
            width: Math.abs(current.x - startPoint.x),
            height: Math.abs(current.y - startPoint.y)
        };

        drawRectangle(selectedRegion);
    });

    image.addEventListener("pointerup", event => {
        if (!isDragging) return;

        event.preventDefault();
        isDragging = false;
        startPoint = null;
        suppressNextClick = true;

        if (!selectedRegion || selectedRegion.width < 0.01 || selectedRegion.height < 0.01) {
            selectedRegion = null;
            drawRectangle(null);
            return;
        }

        drawingEnabled = false;
        image.style.cursor = "";
        onSelectionComplete?.();
    });

    image.addEventListener("pointercancel", () => {
        isDragging = false;
        startPoint = null;
        selectedRegion = null;
        drawRectangle(null);
    });

    return {
        start() {
            drawingEnabled = true;
            selectedRegion = null;
            image.style.cursor = "crosshair";
            drawRectangle(null);
        },

        stop() {
            drawingEnabled = false;
            isDragging = false;
            startPoint = null;
            image.style.cursor = "";
        },

        clear() {
            selectedRegion = null;
            drawRectangle(null);
        },

        getRegion() {
            return selectedRegion;
        },

        isDrawing() {
            return drawingEnabled || isDragging;
        },

        shouldSuppressClick() {
            const shouldSuppress = suppressNextClick;
            suppressNextClick = false;
            return shouldSuppress;
        }
    };
}
