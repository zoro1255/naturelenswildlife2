export default async function handler(req,res){
  const { image } = req.body;

  /* ---------- 1. TRY PLANT.ID ---------- */
  if (process.env.PLANT_ID_KEY) {
    try {
      const r = await fetch("https://api.plant.id/v2/identify", {
        method:"POST",
        headers:{
          "Content-Type":"application/json",
          "Api-Key":process.env.PLANT_ID_KEY
        },
        body:JSON.stringify({
          images:[image],
          details:["common_names","taxonomy","confidence"]
        })
      });

      const d = await r.json();
      if (d.suggestions?.length) {
        const s=d.suggestions[0];
        return res.json({
          name:s.plant_name,
          scientific:s.plant_name,
          confidence:Math.round(s.probability*100)+"%",
          source:"Plant.id",
          easy:"A plant detected by AI.",
          funFact:"Plants produce oxygen 🌱"
        });
      }
    } catch {}
  }

  /* ---------- 2. FALLBACK: iNATURALIST ---------- */
  try {
    const r = await fetch(
      "https://api.inaturalist.org/v1/computervision/score_image",
      { method:"POST", body:image }
    );
    const d = await r.json();

    if (d.results?.length) {
      const t=d.results[0].taxon;
      return res.json({
        name:t.preferred_common_name || t.name,
        scientific:t.name,
        confidence:Math.round(d.results[0].score*100)+"%",
        source:"iNaturalist",
        easy:"An animal or fish identified by community AI.",
        funFact:"iNaturalist uses millions of real observations 🌍"
      });
    }
  } catch {}

  /* ---------- FAIL SAFE ---------- */
  res.json({
    name:"Unknown Species",
    scientific:"N/A",
    confidence:"Low",
    source:"Fallback",
    easy:"Try better lighting or angle.",
    funFact:"Nature can be mysterious!"
  });
}
