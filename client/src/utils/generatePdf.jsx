import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { createRoot } from 'react-dom/client';
import { PdfTemplate } from '../components/PdfTemplate';

export const generateChatPDF = async (messages, userLabel) => {
    // 1. Show immediate feedback (Toast)
    const toast = document.createElement('div');
    toast.innerText = "Downloading Transcript...";
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.padding = '12px 24px';
    toast.style.backgroundColor = '#2563eb'; // Brand Blue
    toast.style.color = '#fff';
    toast.style.borderRadius = '8px';
    toast.style.zIndex = '10000000'; // Above the capture overlay
    toast.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    toast.style.fontSize = '14px';
    toast.style.fontWeight = '500';
    toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    toast.style.transition = 'opacity 0.3s ease';
    document.body.appendChild(toast);

    // Helper to convert image URL to Base64
    const getBase64FromUrl = async (url) => {
        const data = await fetch(url);
        const blob = await data.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => resolve(reader.result);
        });
    };

    let logoBase64 = null;
    try {
        logoBase64 = await getBase64FromUrl('/AskIT.png');
    } catch (e) {
        console.warn("Failed to load logo", e);
    }

    // Ensure html2canvas is available globally
    window.html2canvas = html2canvas;

    return new Promise((resolve, reject) => {
        // Scroll to top
        window.scrollTo(0, 0);

        // 1. Visible Overlay
        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '0';
        container.style.left = '0';
        container.style.width = '210mm';
        container.style.minHeight = '100vh';
        container.style.zIndex = '9999999';
        container.style.backgroundColor = '#ffffff';
        // Add padding to ensure content doesn't hit the very edge of the capture
        container.style.paddingBottom = '50px';

        document.body.appendChild(container);

        // 2. Render Template
        const root = createRoot(container);
        root.render(<PdfTemplate messages={messages} userLabel={userLabel} logoSrc={logoBase64} />);

        setTimeout(async () => {
            try {
                // 3. Capture
                const canvas = await html2canvas(container, {
                    scale: 1.5,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    windowWidth: document.documentElement.scrollWidth,
                    windowHeight: document.documentElement.scrollHeight
                });

                // 4. Pagination & Smart Slicing
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = 210;
                const pdfHeight = 297;

                const marginTop = 10;
                const marginBottom = 20; // 2 cm bottom margin
                const printableHeightMm = pdfHeight - marginTop - marginBottom;
                const printableWidthMm = pdfWidth;

                const imgWidth = canvas.width;
                const imgHeight = canvas.height;

                const pxToMm = printableWidthMm / imgWidth;
                const maxSliceHeightPx = printableHeightMm / pxToMm;

                const ctx = canvas.getContext('2d');
                const pixelData = ctx.getImageData(0, 0, imgWidth, imgHeight).data;

                // Helper to check if a row is blank (white/transparent)
                const isRowBlank = (y) => {
                    for (let x = 0; x < imgWidth; x += 10) {
                        const i = (y * imgWidth + x) * 4;
                        // Check for near-white
                        if (pixelData[i] < 250 || pixelData[i + 1] < 250 || pixelData[i + 2] < 250) {
                            return false;
                        }
                    }
                    return true;
                };

                // Find a safe cut point by scanning upwards
                const findSafeCutY = (startY, maxLimitY) => {
                    const searchRange = 500; // Increased to ~500px range to find a gap
                    const absoluteLimit = Math.min(startY + maxLimitY, imgHeight);

                    if (absoluteLimit >= imgHeight) return imgHeight;

                    for (let y = absoluteLimit; y > absoluteLimit - searchRange; y--) {
                        if (y <= startY) break;
                        if (isRowBlank(Math.floor(y))) {
                            return Math.floor(y);
                        }
                    }
                    return absoluteLimit;
                };

                const addFooter = (pageNum) => {
                    pdf.setFontSize(8);
                    pdf.setTextColor(150);
                    const str = `Page ${pageNum}`;
                    const textWidth = pdf.getStringUnitWidth(str) * pdf.internal.getFontSize() / pdf.internal.scaleFactor;
                    pdf.text(str, pdfWidth - textWidth - 10, pdfHeight - 10);
                };

                let currentY = 0;
                let pageNum = 1;

                while (currentY < imgHeight) {
                    if (pageNum > 1) pdf.addPage();

                    let cutY = findSafeCutY(currentY, maxSliceHeightPx);
                    let sliceHeight = cutY - currentY;

                    // Safety
                    if (sliceHeight <= 10) {
                        // If we are stuck (can't find a gap for a huge block), force move
                        sliceHeight = maxSliceHeightPx;
                        cutY = currentY + sliceHeight;
                    }
                    if (sliceHeight > imgHeight - currentY) {
                        sliceHeight = imgHeight - currentY;
                    }

                    const pageCanvas = document.createElement('canvas');
                    pageCanvas.width = imgWidth;
                    pageCanvas.height = sliceHeight; // Note: if sliceHeight varies, page bottom varies

                    const pageCtx = pageCanvas.getContext('2d');
                    pageCtx.fillStyle = '#ffffff';
                    pageCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

                    pageCtx.drawImage(
                        canvas,
                        0, currentY, imgWidth, sliceHeight,
                        0, 0, imgWidth, sliceHeight
                    );

                    const sliceImgData = pageCanvas.toDataURL('image/png');

                    // Add to PDF
                    const pdfImgHeight = sliceHeight * pxToMm;
                    pdf.addImage(sliceImgData, 'PNG', 0, marginTop, printableWidthMm, pdfImgHeight);

                    addFooter(pageNum);

                    currentY += sliceHeight;
                    pageNum++;
                }

                pdf.save('AskIT-Transcript.pdf');

                // Cleanup
                root.unmount();
                if (document.body.contains(container)) document.body.removeChild(container);
                if (document.body.contains(toast)) document.body.removeChild(toast);
                resolve();

            } catch (error) {
                console.error("PDF Generation Error", error);
                if (document.body.contains(container)) {
                    root.unmount();
                    document.body.removeChild(container);
                }
                if (document.body.contains(toast)) document.body.removeChild(toast);
                reject(error);
            }
        }, 1500);
    });
};
