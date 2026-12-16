(() => {
    function drawSquad(code) {
        const team = rawData[code];
        const plan = APP_STATE.teams[code];
        const selected = new Set([...plan.xi, plan.impact]);
        const reserves = [...new Set([...team.players, ...(plan.customPlayers || [])])]
            .filter(name => !selected.has(name));
        const canvas = document.createElement('canvas');
        canvas.width = 940;
        canvas.height = 380 + (plan.xi.length + Number(Boolean(plan.impact))) * 56
            + Math.ceil(reserves.length / 3) * 28;
        const ctx = canvas.getContext('2d');
        const navy = '#111a31';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = navy;
        ctx.fillRect(0, 0, canvas.width, 145);
        ctx.fillStyle = '#c8f541';
        ctx.fillRect(0, 145, canvas.width, 6);
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('IPL 2027 / SQUAD BUILDER', 36, 36);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px sans-serif';
        ctx.fillText(team.name, 36, 83, 868);
        ctx.font = '18px sans-serif';
        ctx.fillText(`Manager: ${APP_STATE.managerName}`, 36, 118, 868);

        let y = 185;
        function heading(label) {
            ctx.fillStyle = navy;
            ctx.font = 'bold 23px sans-serif';
            ctx.fillText(label, 36, y);
            y += 36;
        }
        function player(name, label) {
            ctx.fillStyle = '#f2f5f9';
            ctx.fillRect(36, y - 22, 868, 49);
            ctx.fillStyle = navy;
            ctx.font = 'bold 18px sans-serif';
            ctx.fillText(`${label}${name}${plan.captain === name ? ' (C)' : ''}`, 48, y, 840);
            ctx.font = '14px sans-serif';
            const details = [getRole(name), isOverseas(name) && 'Overseas', plan.notes[name]]
                .filter(Boolean).join(' · ');
            ctx.fillText(details, 48, y + 18, 840);
            y += 56;
        }

        heading('Playing XI');
        if (plan.xi.length) {
            plan.xi.forEach((name, index) => player(name, `${index + 1}. `));
        } else {
            ctx.font = '16px sans-serif';
            ctx.fillText('No players selected', 36, y);
            y += 27;
        }
        heading('Impact player');
        if (plan.impact) {
            player(plan.impact, '');
        } else {
            ctx.font = '16px sans-serif';
            ctx.fillText('No player selected', 36, y);
            y += 27;
        }

        if (reserves.length) {
            heading('Reserves');
            ctx.font = '16px sans-serif';
            reserves.forEach((name, index) => {
                ctx.fillText(name, 36 + (index % 3) * 290, y + Math.floor(index / 3) * 28, 270);
            });
        }

        return canvas;
    }

    function download(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
    }

    function encodeCanvas(canvas, type) {
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
                if (blob) resolve(blob);
                else reject(new Error('Could not encode squad'));
            }, type, 0.92);
        });
    }

    async function makePdf(codes) {
        const encoder = new TextEncoder();
        const chunks = [];
        const offsets = [0];
        let size = 0;

        function append(value) {
            const bytes = typeof value === 'string' ? encoder.encode(value) : value;
            chunks.push(bytes);
            size += bytes.length;
        }

        function startObject(id) {
            offsets[id] = size;
            append(`${id} 0 obj\n`);
        }

        function textObject(id, body) {
            startObject(id);
            append(`${body}\nendobj\n`);
        }

        append('%PDF-1.4\n');
        textObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
        const pages = codes.map((_, index) => `${3 + index * 3} 0 R`);
        textObject(2, `<< /Type /Pages /Kids [${pages.join(' ')}] /Count ${pages.length} >>`);

        for (const [index, code] of codes.entries()) {
            const canvas = drawSquad(code);
            const picture = await encodeCanvas(canvas, 'image/jpeg');
            const pixels = new Uint8Array(await picture.arrayBuffer());
            const page = 3 + index * 3;
            const { width, height } = canvas;
            textObject(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Squad ${page + 2} 0 R >> >> /Contents ${page + 1} 0 R >>`);
            const commands = `q ${width} 0 0 ${height} 0 0 cm /Squad Do Q\n`;
            textObject(page + 1, `<< /Length ${commands.length} >>\nstream\n${commands}endstream`);
            startObject(page + 2);
            append(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pixels.length} >>\nstream\n`);
            append(pixels);
            append('\nendstream\nendobj\n');
        }

        const crossReference = size;
        append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
        offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10, '0')} 00000 n \n`));
        append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${crossReference}\n%%EOF\n`);
        return new Blob(chunks, { type: 'application/pdf' });
    }

    window.exportSquad = async function (type) {
        const code = APP_STATE.currentTeam;
        const filename = `IPL2027_${code}_${APP_STATE.managerName}`;
        try {
            if (type === 'image') {
                download(await encodeCanvas(drawSquad(code), 'image/png'), `${filename}.png`);
            } else {
                download(await makePdf([code]), `${filename}.pdf`);
            }
        } catch {
            alert('Could not export the squad. Please try again.');
        }
    };

    window.exportAllSquads = async function () {
        const button = document.getElementById('btn-export-all');
        button.disabled = true;
        try {
            const filename = `IPL2027_ALL_TEAMS_${APP_STATE.managerName}.pdf`;
            download(await makePdf(Object.keys(rawData)), filename);
        } catch {
            alert('Could not export all teams. Please try again.');
        } finally {
            button.disabled = false;
        }
    };
})();
