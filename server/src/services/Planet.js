export async function AstroDetails(FormDate) {
    try {
        const res = await fetch("https://json.freeastrologyapi.com/planets", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": "sNBvIazn4X5ItcoXrv8J51tORmblo0JCahSWuRew"
        },
        body: JSON.stringify(FormDate.payload)
        });

        const result = await res.json();
        return result.output;

    } catch (error) {
        console.error("Submit Error:", error);
    }
}