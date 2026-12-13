// YNeet Zoom Map — Biology.
// Level 0: Biology → Level 1: NEET units → Level 2: NCERT chapters →
// Level 3: topics → Level 4: key facts (+ a memory hook) and 5-MCQ practice.
//
// Chapter names MUST match backend/src/utils/weightage.js (BASELINE) so the
// backend can attach weightage and the student's accuracy to each chapter.
// `match` = words looked for in the question bank's `topic` field to give a
// topic its own accuracy colour and practice set (lower-case, any one matches).
// Content is AI-drafted from NCERT — review in the admin before promoting it.

const t = (title, match, facts, hook) => ({ title, match, facts, hook });

export const ZOOM_BIOLOGY = {
  title: "Biology",
  idea: "90 of the 180 NEET questions. Zoom from the whole subject down to a single fact.",
  units: [
    {
      id: "diversity",
      title: "Diversity in the Living World",
      emoji: "🦋",
      idea: "How we name, group and tell apart millions of living things.",
      chapters: [
        {
          chapter: "The Living World",
          classLevel: "11th",
          idea: "What 'living' means, and the rules for naming and ranking organisms.",
          topics: [
            t("What is living?", ["living", "characteristic"], [
              "Growth, reproduction and metabolism are features of living things, but growth and reproduction are not defining — crystals grow, mules and worker bees don't reproduce.",
              "Metabolism and cellular organisation are defining features; consciousness (responding to surroundings) is the most obvious one.",
              "Growth in living organisms is from inside (intrinsic); in non-living things it's by accumulation on the surface.",
            ], "Defining = Metabolism + Consciousness + Cellular organisation."),
            t("Nomenclature", ["nomenclature", "binomial", "naming"], [
              "Binomial nomenclature was given by Carolus Linnaeus: Genus (capital) + specific epithet (small), e.g. Mangifera indica.",
              "Names are Latinised, printed in italics, or underlined separately when handwritten.",
              "Plants follow ICBN; animals follow ICZN.",
            ]),
            t("Taxonomic hierarchy", ["hierarchy", "taxonomic", "categor", "taxon"], [
              "Kingdom → Phylum/Division → Class → Order → Family → Genus → Species (7 obligate categories).",
              "Moving up, common characters decrease and number of organisms increases.",
              "Species is the basic unit of classification; e.g. Homo sapiens — order Primata, family Hominidae.",
            ], "King Philip Came Over For Good Soup."),
            t("Taxonomic aids", ["herbarium", "museum", "botanical garden", "zoo", "key", "taxonomic aid"], [
              "Herbarium: dried, pressed plant specimens on sheets.",
              "Taxonomic key: based on contrasting characters in pairs (couplets); each statement is a lead.",
              "Flora, manuals, monographs and catalogues are written aids; Royal Botanical Garden, Kew is famous.",
            ]),
          ],
        },
        {
          chapter: "Biological Classification",
          classLevel: "11th",
          idea: "Whittaker's five kingdoms — plus viruses and others that don't fit.",
          topics: [
            t("Five-kingdom system", ["kingdom", "whittaker", "classification system"], [
              "R.H. Whittaker (1969): Monera, Protista, Fungi, Plantae, Animalia.",
              "Criteria: cell structure, body organisation, mode of nutrition, reproduction and phylogeny.",
              "Monera are the only prokaryotes; Protista are unicellular eukaryotes.",
            ]),
            t("Monera", ["monera", "bacteria", "archae", "cyanobacteria", "mycoplasma"], [
              "Archaebacteria live in extreme habitats: halophiles (salty), thermoacidophiles (hot springs), methanogens (cattle gut, produce biogas).",
              "Cyanobacteria (e.g. Nostoc, Anabaena) photosynthesise; heterocysts fix nitrogen.",
              "Mycoplasma has no cell wall, is the smallest living cell and survives without oxygen.",
            ]),
            t("Protista", ["protist", "diatom", "dinoflagellate", "euglen", "slime", "protozoa"], [
              "Diatoms: silica walls ('soapboxes'), form diatomaceous earth; chief producers in oceans.",
              "Dinoflagellates: red tides (Gonyaulax); Euglenoids have a pellicle, not a cell wall.",
              "Protozoa: amoeboid, flagellated (Trypanosoma — sleeping sickness), ciliated (Paramoecium), sporozoans (Plasmodium — malaria).",
            ]),
            t("Fungi", ["fungi", "fungus", "phycomycetes", "ascomycetes", "basidiomycetes", "deuteromycetes"], [
              "Cell wall of chitin; mostly saprophytic; body of hyphae forming mycelium.",
              "Phycomycetes (Rhizopus, Albugo), Ascomycetes — sac fungi (yeast, Penicillium, Neurospora), Basidiomycetes — club fungi (mushroom, Puccinia).",
              "Deuteromycetes are 'imperfect fungi' — only asexual phase known (Alternaria, Trichoderma).",
            ], "Asco = sac, Basidio = club, Deutero = 'don't know the sex'."),
            t("Viruses, viroids, lichens", ["virus", "viroid", "lichen", "prion"], [
              "Viruses are non-cellular, inert outside a host; contain RNA or DNA, never both. TMV was the first discovered (Ivanowsky; named by Beijerinck).",
              "Viroids (T.O. Diener) are free RNA without a protein coat — potato spindle tuber disease.",
              "Lichens: alga (phycobiont) + fungus (mycobiont); good pollution indicators — they don't grow in polluted areas.",
            ]),
          ],
        },
        {
          chapter: "Plant Kingdom",
          classLevel: "11th",
          idea: "From algae to flowering plants — and the life cycles that link them.",
          topics: [
            t("Algae", ["alga", "chlorophyceae", "phaeophyceae", "rhodophyceae"], [
              "Chlorophyceae (green): chlorophyll a, b; starch; Chlamydomonas, Spirogyra.",
              "Phaeophyceae (brown): fucoxanthin; mannitol and laminarin; Laminaria, Sargassum.",
              "Rhodophyceae (red): r-phycoerythrin; floridean starch; Polysiphonia, Gelidium (agar).",
            ]),
            t("Bryophytes", ["bryophyte", "moss", "liverwort", "marchantia", "funaria"], [
              "'Amphibians of the plant kingdom' — need water for fertilisation.",
              "Main plant body is the gametophyte (haploid); sporophyte depends on it.",
              "Liverworts (Marchantia) reproduce by gemmae; mosses (Funaria, Sphagnum) have protonema stage. Sphagnum gives peat.",
            ]),
            t("Pteridophytes", ["pteridophyte", "fern", "selaginella", "salvinia", "heterospor"], [
              "First vascular plants (xylem, phloem); main body is the sporophyte.",
              "Heterosporous forms (Selaginella, Salvinia) make micro- and megaspores — a precursor to the seed habit.",
              "Gametophyte is the prothallus, needing cool damp places.",
            ]),
            t("Gymnosperms & angiosperms", ["gymnosperm", "angiosperm", "cycas", "pinus", "double fertil"], [
              "Gymnosperms have naked ovules: Cycas (coralloid roots with cyanobacteria), Pinus (mycorrhiza). Sequoia is the tallest tree.",
              "Angiosperms have ovules enclosed in an ovary; double fertilisation gives a triploid endosperm.",
              "Smallest angiosperm: Wolffia; tallest: Eucalyptus.",
            ]),
            t("Life cycles", ["life cycle", "haplontic", "diplontic", "haplo-diplontic", "alternation"], [
              "Haplontic: dominant haploid (Volvox, Spirogyra, Chlamydomonas).",
              "Diplontic: dominant diploid sporophyte (seed plants, Fucus among algae).",
              "Haplo-diplontic: bryophytes and pteridophytes (and Ectocarpus, Polysiphonia, Kelps).",
            ]),
          ],
        },
        {
          chapter: "Animal Kingdom",
          classLevel: "11th",
          idea: "Sorting animals by body plan — symmetry, layers, coelom, segmentation, notochord.",
          topics: [
            t("Basis of classification", ["symmetry", "coelom", "diploblastic", "triploblastic", "segment", "basis of classification"], [
              "Diploblastic: Cnidaria, Ctenophora; all others from Platyhelminthes up are triploblastic.",
              "Acoelomates: Platyhelminthes; pseudocoelomates: Aschelminthes; true coelom: Annelida onwards.",
              "Radial symmetry: Cnidaria, Ctenophora, adult Echinoderms.",
            ]),
            t("Non-chordates (Porifera → Annelida)", ["porifera", "cnidaria", "coelenterate", "ctenophora", "platyhelminth", "aschelminth", "annelid"], [
              "Porifera: canal system, choanocytes, spicules (Sycon, Spongilla).",
              "Cnidaria: cnidoblasts; polyp and medusa (Obelia shows metagenesis). Ctenophora: comb plates, bioluminescence.",
              "Platyhelminthes have flame cells; Annelida have nephridia and metameric segmentation (Nereis, earthworm, leech).",
            ]),
            t("Non-chordates (Arthropoda → Echinodermata)", ["arthropod", "mollus", "echinoderm", "hemichordat"], [
              "Arthropoda is the largest phylum: jointed legs, chitin exoskeleton, Malpighian tubules.",
              "Mollusca: mantle, radula (rasping organ) — Pila, Octopus, Sepia.",
              "Echinodermata: water vascular system, all marine. Hemichordata (Balanoglossus) has a proboscis gland.",
            ]),
            t("Chordates", ["chordat", "pisces", "amphibia", "reptil", "aves", "mammal", "cyclostom"], [
              "Three chordate features: notochord, dorsal hollow nerve cord, pharyngeal gill slits.",
              "Cyclostomes are jawless (Petromyzon); Chondrichthyes have cartilage and placoid scales (Scoliodon); Osteichthyes have air bladders.",
              "Aves have pneumatic bones; mammals have mammary glands and hair, external ears (pinnae).",
            ], "Heart chambers: fish 2, amphibians and most reptiles 3, crocodiles, birds and mammals 4."),
          ],
        },
      ],
    },
    {
      id: "structure",
      title: "Structural Organisation in Plants & Animals",
      emoji: "🌿",
      idea: "What plants and animals look like outside and inside.",
      chapters: [
        {
          chapter: "Morphology of Flowering Plants",
          classLevel: "11th",
          idea: "Root, stem, leaf, flower, fruit, seed — and how to write a flower as a formula.",
          topics: [
            t("Root & stem modifications", ["root", "stem", "modification", "tendril", "rhizome", "tuber"], [
              "Tap root from radicle (dicots); fibrous roots in monocots; adventitious roots from other parts (banyan prop roots, maize stilt roots).",
              "Pneumatophores help respiration in mangroves (Rhizophora).",
              "Stem modifications: potato tuber, ginger rhizome, Opuntia phylloclade, grapevine tendrils, Bougainvillea thorns.",
            ]),
            t("Leaf", ["leaf", "phyllotaxy", "venation"], [
              "Phyllotaxy: alternate (china rose), opposite (Calotropis, guava), whorled (Alstonia).",
              "Reticulate venation in dicots, parallel in monocots.",
              "Pea leaflets become tendrils; cactus leaves become spines.",
            ]),
            t("Inflorescence & flower", ["flower", "inflorescence", "aestivation", "placentation", "hypogyn", "perigyn", "epigyn"], [
              "Racemose: main axis keeps growing; cymose: main axis ends in a flower.",
              "Aestivation: valvate (Calotropis), twisted (China rose, cotton), imbricate (Cassia), vexillary (pea, bean).",
              "Placentation: marginal (pea), axile (china rose, tomato), parietal (mustard), free central (Dianthus), basal (sunflower).",
            ]),
            t("Fruit, seed & families", ["fruit", "seed", "fabaceae", "solanaceae", "liliaceae", "floral formula"], [
              "Mango and coconut are drupes; in coconut the edible part is the endosperm.",
              "Fabaceae: vexillary aestivation, diadelphous stamens (9+1), legume pod.",
              "Solanaceae: swollen placenta, axile placentation (tomato, potato, brinjal). Liliaceae: trimerous perianth, monocot.",
            ]),
          ],
        },
        {
          chapter: "Anatomy of Flowering Plants",
          classLevel: "11th",
          idea: "The tissues inside a plant and how dicots differ from monocots.",
          topics: [
            t("Meristems & simple tissues", ["meristem", "parenchyma", "collenchyma", "sclerenchyma", "tissue"], [
              "Apical, intercalary (grasses) and lateral meristems (cambium) — lateral ones cause secondary growth.",
              "Collenchyma has corner thickening of pectin; sclerenchyma has lignified walls (fibres, sclereids).",
              "Parenchyma is the most common simple tissue.",
            ]),
            t("Complex tissues", ["xylem", "phloem", "complex tissue", "tracheid", "sieve"], [
              "Xylem: tracheids, vessels, xylem fibres, xylem parenchyma. Vessels are the hallmark of angiosperms.",
              "Phloem: sieve tubes, companion cells, phloem parenchyma, fibres; gymnosperms lack sieve tubes and companion cells.",
              "Protoxylem toward centre = endarch (stem); toward periphery = exarch (root).",
            ]),
            t("Dicot vs monocot", ["dicot", "monocot", "vascular bundle", "anatomy of root", "anatomy of stem"], [
              "Dicot stem: vascular bundles in a ring, conjoint, open (cambium present).",
              "Monocot stem: scattered bundles with bundle sheath, closed (no cambium).",
              "Roots have radial bundles; endodermis has Casparian strips of suberin.",
            ]),
            t("Secondary growth", ["secondary growth", "cambium", "cork", "annual ring", "heartwood", "periderm"], [
              "Vascular cambium makes more secondary xylem than phloem.",
              "Annual rings = spring wood (light, wide vessels) + autumn wood (dark, narrow vessels).",
              "Heartwood is dark and non-conducting; sapwood conducts water. Periderm = phellogen + phellem (cork) + phelloderm.",
            ]),
          ],
        },
        {
          chapter: "Structural Organisation in Animals",
          classLevel: "11th",
          idea: "Animal tissues and one model animal (the frog / cockroach / earthworm) in detail.",
          topics: [
            t("Epithelial tissue", ["epitheli", "squamous", "cuboidal", "columnar", "gland"], [
              "Squamous lines alveoli and blood vessels; cuboidal lines ducts and nephron tubules; ciliated columnar lines fallopian tubes and bronchioles.",
              "Compound (stratified) epithelium protects — skin, buccal cavity.",
              "Junctions: tight (stop leakage), adhering (cement), gap (communication).",
            ]),
            t("Connective tissue", ["connective", "cartilage", "bone", "adipose", "blood", "tendon", "ligament"], [
              "Most abundant and widely distributed tissue.",
              "Tendons join muscle to bone; ligaments join bone to bone.",
              "Blood is a fluid connective tissue; bone matrix is rich in calcium salts and collagen.",
            ]),
            t("Muscle & nervous tissue", ["muscle tissue", "neural tissue", "nervous tissue", "skeletal", "smooth", "cardiac"], [
              "Skeletal: striated, voluntary; smooth: non-striated, involuntary; cardiac: striated, involuntary, with intercalated discs.",
              "Neurons are excitable cells; neuroglia make up over half the neural tissue volume.",
            ]),
            t("Model animals", ["frog", "cockroach", "earthworm", "periplaneta", "rana", "pheretima"], [
              "Cockroach: 13 chambered heart, open circulation, Malpighian tubules for excretion, mosaic vision.",
              "Earthworm: setae for locomotion, clitellum in segments 14–16, hermaphrodite.",
              "Frog: 3-chambered heart, excretes urea (ureotelic), shows sexual dimorphism.",
            ]),
          ],
        },
      ],
    },
    {
      id: "cell",
      title: "Cell: Structure and Function",
      emoji: "🔬",
      idea: "The unit of life, the molecules it's made of, and how it divides.",
      chapters: [
        {
          chapter: "Cell — The Unit of Life",
          classLevel: "11th",
          idea: "Prokaryotic vs eukaryotic cells and what each organelle does.",
          topics: [
            t("Cell theory & cell types", ["cell theory", "prokaryot", "eukaryot"], [
              "Schleiden and Schwann proposed cell theory; Virchow added Omnis cellula-e cellula (cells from pre-existing cells).",
              "Prokaryotes lack a nuclear membrane and membrane-bound organelles; have 70S ribosomes, plasmids, mesosomes.",
              "Eukaryotes have 80S ribosomes in cytoplasm; mitochondria and chloroplasts have their own 70S ribosomes.",
            ]),
            t("Membrane & wall", ["membrane", "fluid mosaic", "cell wall", "transport"], [
              "Fluid mosaic model: Singer and Nicolson (1972).",
              "Plant cell walls: cellulose, hemicellulose, pectin; middle lamella is mainly calcium pectate.",
              "Na⁺/K⁺ pump is active transport and uses ATP.",
            ]),
            t("Endomembrane system", ["endoplasmic", "golgi", "lysosome", "vacuole", "endomembrane"], [
              "ER, Golgi, lysosomes and vacuoles work together; mitochondria, chloroplasts and peroxisomes are not part of it.",
              "RER makes proteins; SER makes lipids (steroid hormones). Golgi packages and glycosylates — cis face receives, trans face ships.",
              "Lysosomes contain acid hydrolases; the tonoplast surrounds the plant vacuole.",
            ]),
            t("Mitochondria, plastids, nucleus", ["mitochondri", "plastid", "chloroplast", "nucleus", "ribosome", "centrosome", "cilia"], [
              "Mitochondria: cristae, own circular DNA — powerhouse (aerobic respiration).",
              "Chloroplast: thylakoids stacked as grana in stroma.",
              "Nucleolus makes rRNA. Cilia/flagella have a 9+2 axoneme; centrioles have a 9+0 (triplet) cartwheel.",
            ]),
          ],
        },
        {
          chapter: "Biomolecules",
          classLevel: "11th",
          idea: "The chemicals of life — and enzymes that speed them up.",
          topics: [
            t("Carbohydrates & lipids", ["carbohydrate", "polysaccharide", "lipid", "fatty acid", "sugar"], [
              "Cellulose is a homopolymer of glucose; starch forms a helix that holds iodine (blue colour); glycogen is animal storage.",
              "Chitin is a complex polysaccharide (exoskeleton of arthropods, fungal walls).",
              "Lipids are not strictly macromolecules (molecular weight < 800 Da) but appear in the acid-insoluble fraction as membrane vesicles.",
            ]),
            t("Proteins & amino acids", ["protein", "amino acid", "peptide", "collagen", "rubisco"], [
              "20 types of amino acids; peptide bonds link them.",
              "Primary → secondary (helix) → tertiary → quaternary structure (haemoglobin has 4 subunits).",
              "RuBisCO is the most abundant protein in the biosphere; collagen is most abundant in animals.",
            ]),
            t("Nucleic acids", ["nucleic", "nucleotide", "nucleoside"], [
              "Nucleoside = sugar + base; nucleotide = nucleoside + phosphate.",
              "Phosphodiester bonds join nucleotides.",
              "Adenine and guanine are purines; cytosine, thymine, uracil are pyrimidines.",
            ]),
            t("Enzymes", ["enzyme", "inhibit", "cofactor", "coenzyme", "michaelis"], [
              "Enzymes lower activation energy; most are proteins (ribozymes are RNA).",
              "Competitive inhibition: malonate inhibits succinic dehydrogenase.",
              "Six classes: oxidoreductases, transferases, hydrolases, lyases, isomerases, ligases. Prosthetic group is tightly bound (haem in peroxidase).",
            ], "Classes in order: Over The HILL."),
          ],
        },
        {
          chapter: "Cell Cycle and Cell Division",
          classLevel: "11th",
          idea: "How one cell becomes two (mitosis) or four haploid cells (meiosis).",
          topics: [
            t("Cell cycle & interphase", ["cell cycle", "interphase", "g1", "s phase", "g2", "g0"], [
              "Interphase (G1, S, G2) takes up over 95% of the cycle; a human cell cycle is about 24 hours.",
              "DNA doubles in S phase but chromosome number does not.",
              "G0 is the quiescent stage — cells stay metabolically active but don't divide (e.g. heart cells).",
            ]),
            t("Mitosis", ["mitosis", "metaphase", "anaphase", "prophase", "telophase", "cytokinesis"], [
              "Prophase → metaphase → anaphase → telophase; equational division.",
              "Metaphase is best for studying chromosome morphology; centromeres split at anaphase.",
              "Plant cells divide the cytoplasm by a cell plate; animal cells by a furrow.",
            ]),
            t("Meiosis I", ["meiosis i", "leptotene", "zygotene", "pachytene", "diplotene", "diakinesis", "crossing over"], [
              "Prophase I: leptotene → zygotene (synapsis, synaptonemal complex) → pachytene (crossing over, recombinase) → diplotene (chiasmata) → diakinesis.",
              "Homologous chromosomes separate in anaphase I — reductional division.",
            ], "Lazy Zebras Prefer Dark Doors."),
            t("Meiosis II & significance", ["meiosis ii", "meiosis", "significance"], [
              "Meiosis II is like mitosis — sister chromatids separate.",
              "Meiosis keeps chromosome number constant across generations and creates variation.",
              "Interkinesis between meiosis I and II has no DNA replication.",
            ]),
          ],
        },
      ],
    },
    {
      id: "plantphys",
      title: "Plant Physiology",
      emoji: "🌱",
      idea: "How plants move water, make food, release energy and grow.",
      chapters: [
        {
          chapter: "Transport in Plants",
          classLevel: "11th",
          idea: "Water up the xylem, food through the phloem.",
          topics: [
            t("Water potential & osmosis", ["water potential", "osmosis", "plasmolysis", "imbibition", "diffusion"], [
              "Pure water has the highest water potential (zero); solutes make it negative: Ψw = Ψs + Ψp.",
              "Plasmolysis happens in a hypertonic solution.",
              "Imbibition (swelling of seeds, wood) is a type of diffusion.",
            ]),
            t("Ascent of sap & transpiration", ["transpiration", "ascent", "cohesion", "stomata", "root pressure", "guttation"], [
              "Cohesion–tension–transpiration pull is the main force moving water up.",
              "Root pressure shows as guttation; it can push water only a few metres.",
              "Stomata open when guard cells take in K⁺ and become turgid.",
            ]),
            t("Phloem transport", ["phloem transport", "translocation", "mass flow", "pressure flow"], [
              "Pressure flow (mass flow) hypothesis: sugar loaded at source, unloaded at sink.",
              "Phloem transport is bidirectional; xylem is unidirectional.",
            ]),
          ],
        },
        {
          chapter: "Mineral Nutrition",
          classLevel: "11th",
          idea: "Which elements plants need and how nitrogen gets fixed.",
          topics: [
            t("Essential elements", ["essential element", "macronutrient", "micronutrient", "deficiency", "hydroponics"], [
              "Hydroponics (Julius von Sachs) identified essential elements.",
              "Mobile elements (N, K, Mg) show deficiency first in older leaves; immobile ones (Ca) in younger parts.",
              "Mn toxicity can cause Fe, Mg and Ca deficiency.",
            ]),
            t("Nitrogen fixation", ["nitrogen", "nitrogenase", "nodule", "rhizobium", "leghaemoglobin"], [
              "Nitrogenase (Mo-Fe protein) converts N₂ to NH₃ and is sensitive to oxygen.",
              "Leghaemoglobin in root nodules protects nitrogenase from oxygen (pink colour).",
              "Nitrifying bacteria: Nitrosomonas (NH₃→NO₂⁻), Nitrobacter (NO₂⁻→NO₃⁻); denitrification by Pseudomonas, Thiobacillus.",
            ]),
          ],
        },
        {
          chapter: "Photosynthesis in Higher Plants",
          classLevel: "11th",
          idea: "Light makes ATP and NADPH; the Calvin cycle uses them to fix CO₂.",
          topics: [
            t("Pigments & light reaction", ["pigment", "light reaction", "photosystem", "chlorophyll", "photolysis"], [
              "Chlorophyll a is the chief pigment; PS I reaction centre P700, PS II P680.",
              "Photolysis of water at PS II releases O₂ (inside the thylakoid lumen).",
              "Red and blue light give the highest photosynthesis (action spectrum).",
            ]),
            t("Electron transport & ATP", ["electron transport", "z scheme", "photophosphorylation", "chemiosmo", "cyclic"], [
              "Non-cyclic (Z-scheme) uses PS II and PS I, makes ATP and NADPH.",
              "Cyclic photophosphorylation uses only PS I and makes only ATP (in stroma lamellae).",
              "ATP forms by chemiosmosis — protons move out through ATP synthase (CF₀–CF₁).",
            ]),
            t("Calvin cycle (C3)", ["calvin", "c3", "rubisco", "carboxylation", "dark reaction"], [
              "Carboxylation by RuBisCO: RuBP + CO₂ → 2 × 3-PGA (first stable product).",
              "One glucose needs 6 turns: 18 ATP + 12 NADPH.",
              "Three stages: carboxylation, reduction, regeneration of RuBP.",
            ], "Per CO₂: 3 ATP + 2 NADPH."),
            t("C4 & photorespiration", ["c4", "photorespiration", "kranz", "pep", "hatch"], [
              "C4 plants (maize, sugarcane) have Kranz anatomy; first product is oxaloacetate (4C), made by PEP carboxylase.",
              "Photorespiration wastes energy — RuBisCO binds O₂; it's absent in C4 plants.",
              "Blackman's law of limiting factors applies to photosynthesis rate.",
            ]),
          ],
        },
        {
          chapter: "Respiration in Plants",
          classLevel: "11th",
          idea: "Breaking glucose down to release energy as ATP.",
          topics: [
            t("Glycolysis & fermentation", ["glycolysis", "fermentation", "emp", "anaerobic"], [
              "Glycolysis (EMP pathway) happens in cytoplasm: glucose → 2 pyruvate, net 2 ATP + 2 NADH.",
              "Yeast ferments pyruvate to ethanol + CO₂; muscles make lactic acid.",
            ]),
            t("Krebs cycle", ["krebs", "tca", "citric", "pyruvate", "acetyl"], [
              "Pyruvate → acetyl CoA in the mitochondrial matrix (link reaction).",
              "First product: citric acid (6C) from acetyl CoA + oxaloacetate.",
              "Per pyruvate: 4 NADH, 1 FADH₂ (incl. link reaction: 1 NADH), 1 GTP/ATP via the cycle.",
            ]),
            t("ETS & oxidative phosphorylation", ["electron transport", "ets", "oxidative phosphorylation", "cytochrome"], [
              "ETS is on the inner mitochondrial membrane; O₂ is the final electron acceptor (forms water).",
              "One NADH gives ~3 ATP, one FADH₂ ~2 ATP — net 38 ATP per glucose in aerobic respiration (NCERT value).",
            ]),
            t("Respiratory quotient", ["respiratory quotient", "rq", "amphibolic"], [
              "RQ = CO₂ released ÷ O₂ used. Carbohydrates 1, fats < 1 (tripalmitin ≈ 0.7), proteins ≈ 0.9.",
              "Respiration is amphibolic — it both breaks down and builds up molecules.",
            ]),
          ],
        },
        {
          chapter: "Plant Growth and Development",
          classLevel: "11th",
          idea: "Growth phases and the five hormones that control them.",
          topics: [
            t("Growth & differentiation", ["growth", "differentiation", "plasticity", "dedifferentiation"], [
              "Growth curve is sigmoid: lag → log (exponential) → stationary.",
              "Dedifferentiation: permanent cells regain division (interfascicular cambium, cork cambium).",
              "Heterophylly (cotton, buttercup) shows plasticity.",
            ]),
            t("Auxins & gibberellins", ["auxin", "gibberellin", "iaa", "apical dominance"], [
              "Auxin (IAA) causes apical dominance, rooting of cuttings; 2,4-D is a weedicide.",
              "Gibberellins cause stem elongation (bolting), increase sugarcane length, speed up malting.",
            ]),
            t("Cytokinins, ethylene, ABA", ["cytokinin", "ethylene", "abscisic", "aba", "stress hormone"], [
              "Cytokinins promote cell division and delay leaf senescence; kinetin was first from herring sperm DNA.",
              "Ethylene is a gaseous hormone — fruit ripening, flowering in pineapple (ethephon).",
              "ABA is the stress hormone — closes stomata, induces seed dormancy.",
            ]),
            t("Photoperiodism & vernalisation", ["photoperiod", "vernali", "short day", "long day"], [
              "Photoperiodism: flowering response to day length; leaves perceive the stimulus.",
              "Vernalisation: low temperature promotes flowering (winter wheat, biennials).",
            ]),
          ],
        },
      ],
    },
    {
      id: "humanphys",
      title: "Human Physiology",
      emoji: "🫀",
      idea: "How the human body digests, breathes, circulates, excretes, moves and is controlled.",
      chapters: [
        {
          chapter: "Digestion and Absorption",
          classLevel: "11th",
          idea: "Breaking food into absorbable pieces.",
          topics: [
            t("Digestive enzymes", ["digest", "enzyme", "pepsin", "trypsin", "amylase", "lipase"], [
              "Salivary amylase starts starch digestion (~30%); pepsin needs acid (HCl from oxyntic cells).",
              "Enterokinase activates trypsinogen → trypsin.",
              "Bile has no enzymes; it emulsifies fats.",
            ]),
            t("Absorption & disorders", ["absorption", "villi", "jaundice", "diarrh", "vomit"], [
              "Fats are absorbed as micelles → chylomicrons into lacteals.",
              "Jaundice: liver affected, skin and eyes turn yellow from bile pigments.",
            ]),
          ],
        },
        {
          chapter: "Breathing and Exchange of Gases",
          classLevel: "11th",
          idea: "Getting O₂ in and CO₂ out — and carrying both in blood.",
          topics: [
            t("Mechanism of breathing", ["breathing", "inspiration", "expiration", "diaphragm", "lung volume", "vital capacity"], [
              "Inspiration: diaphragm contracts, external intercostals contract, lung pressure falls below atmospheric.",
              "Tidal volume ≈ 500 mL; vital capacity = IRV + TV + ERV.",
              "Residual volume can't be measured with a spirometer.",
            ]),
            t("Transport of gases", ["transport of gas", "oxygen dissociation", "haemoglobin", "carbonic anhydrase", "partial pressure"], [
              "About 97% O₂ goes as oxyhaemoglobin; 20–25% CO₂ as carbaminohaemoglobin, ~70% as bicarbonate.",
              "Oxygen dissociation curve is sigmoid; shifts right with high pCO₂, H⁺, temperature (Bohr effect).",
              "Carbonic anhydrase is in RBCs.",
            ]),
            t("Regulation & disorders", ["regulation of respiration", "asthma", "emphysema", "respiratory disorder"], [
              "Respiratory rhythm centre is in the medulla; pneumotaxic centre in the pons.",
              "Emphysema: alveolar walls damaged (smoking); asthma: bronchi inflamed.",
            ]),
          ],
        },
        {
          chapter: "Body Fluids and Circulation",
          classLevel: "11th",
          idea: "Blood, lymph and the heart that pumps them.",
          topics: [
            t("Blood & blood groups", ["blood", "plasma", "blood group", "rh", "coagul", "wbc", "platelet"], [
              "Neutrophils are the most abundant WBCs (60–65%); basophils the least.",
              "O is the universal donor, AB the universal recipient.",
              "Rh incompatibility can cause erythroblastosis foetalis (Rh⁻ mother, Rh⁺ foetus, second pregnancy).",
            ]),
            t("Heart & cardiac cycle", ["heart", "cardiac cycle", "sa node", "pacemaker", "ecg", "heart sound"], [
              "SA node is the pacemaker (70–75 beats/min); AV node and bundle of His carry the impulse.",
              "Cardiac cycle ≈ 0.8 s; stroke volume ≈ 70 mL; cardiac output ≈ 5 L/min.",
              "ECG: P (atrial depolarisation), QRS (ventricular depolarisation), T (ventricular repolarisation). Lub = AV valves close, dub = semilunar valves close.",
            ]),
            t("Double circulation & disorders", ["double circulation", "hypertension", "coronary", "angina", "heart failure"], [
              "Pulmonary + systemic circulation; hepatic portal system carries blood from intestine to liver.",
              "Hypertension: ≥ 140/90 mmHg. Angina = chest pain from too little O₂ to heart muscle.",
            ]),
          ],
        },
        {
          chapter: "Excretory Products and Their Elimination",
          classLevel: "11th",
          idea: "How the kidney filters blood and makes urine.",
          topics: [
            t("Nephron & urine formation", ["nephron", "glomerul", "filtration", "reabsorption", "gfr", "urine formation"], [
              "GFR ≈ 125 mL/min (180 L/day); ~99% is reabsorbed.",
              "PCT reabsorbs most (glucose, amino acids, Na⁺); descending limb is permeable to water only, ascending limb to electrolytes only.",
              "Counter-current mechanism (Henle's loop + vasa recta) concentrates urine.",
            ]),
            t("Regulation of kidney", ["adh", "renin", "angiotensin", "aldosterone", "anf", "regulation of kidney"], [
              "ADH (vasopressin) increases water reabsorption; lack causes diabetes insipidus.",
              "Renin–angiotensin system raises blood pressure and GFR; ANF lowers it.",
            ]),
            t("Excretory patterns & disorders", ["ammonotelic", "ureotelic", "uricotelic", "dialysis", "uremia", "renal calculi"], [
              "Ammonotelic: bony fish, aquatic amphibians; ureotelic: mammals; uricotelic: birds, reptiles, insects.",
              "Uremia → haemodialysis; renal calculi are kidney stones.",
            ]),
          ],
        },
        {
          chapter: "Locomotion and Movement",
          classLevel: "11th",
          idea: "Muscle contraction, the skeleton and the joints between bones.",
          topics: [
            t("Muscle contraction", ["sarcomere", "actin", "myosin", "sliding filament", "muscle contraction"], [
              "Sliding filament theory: actin slides over myosin, the I-band and H-zone shorten, A-band stays the same.",
              "Ca²⁺ binds troponin to uncover active sites on actin.",
              "Red fibres have myoglobin and many mitochondria (aerobic); white fibres are fast, anaerobic.",
            ]),
            t("Skeleton", ["skeleton", "bone", "vertebra", "rib", "skull"], [
              "Adult human: 206 bones; skull 22, ribs 12 pairs (7 true, 3 false, 2 floating).",
              "Vertebral formula C7 T12 L5 S1 (fused) Co1 (fused).",
            ]),
            t("Joints & disorders", ["joint", "arthritis", "osteoporosis", "gout", "myasthenia", "tetany"], [
              "Fibrous (skull sutures), cartilaginous (vertebrae), synovial — ball and socket (shoulder), hinge (knee), pivot (atlas–axis), saddle (thumb carpal–metacarpal).",
              "Gout: uric acid crystals in joints; myasthenia gravis: autoimmune; tetany: low Ca²⁺.",
            ]),
          ],
        },
        {
          chapter: "Neural Control and Coordination",
          classLevel: "11th",
          idea: "Nerve impulses, the brain and the sense organs.",
          topics: [
            t("Nerve impulse & synapse", ["impulse", "action potential", "resting potential", "synapse", "neurotransmitter"], [
              "Resting membrane: outside positive, inside negative (more Na⁺ outside, more K⁺ inside).",
              "Depolarisation by Na⁺ entry; repolarisation by K⁺ exit.",
              "Chemical synapses use neurotransmitters such as acetylcholine.",
            ]),
            t("Brain", ["brain", "cerebrum", "cerebellum", "medulla", "hypothalamus", "corpus callosum"], [
              "Corpus callosum joins the two cerebral hemispheres.",
              "Hypothalamus controls temperature, hunger, thirst and pituitary hormones.",
              "Medulla controls respiration, heart and gastric secretion; cerebellum coordinates balance.",
            ]),
            t("Eye & ear", ["eye", "ear", "retina", "cochlea", "rod", "cone", "organ of corti"], [
              "Rods (rhodopsin) for dim light; cones for colour (3 types). Fovea has only cones; blind spot has none.",
              "Organ of Corti (on basilar membrane in cochlea) is the hearing receptor.",
              "Vestibular apparatus (crista, macula) maintains balance.",
            ]),
          ],
        },
        {
          chapter: "Chemical Coordination and Integration",
          classLevel: "11th",
          idea: "Hormones — where they come from and what they do.",
          topics: [
            t("Hypothalamus & pituitary", ["pituitary", "hypothalamus", "growth hormone", "oxytocin", "prolactin"], [
              "Posterior pituitary stores oxytocin and ADH made in the hypothalamus.",
              "Excess GH in children → gigantism; in adults → acromegaly. Deficiency → dwarfism.",
            ]),
            t("Thyroid, parathyroid, adrenal", ["thyroid", "parathyroid", "adrenal", "cortisol", "adrenaline", "goitre"], [
              "Iodine deficiency → goitre; hypothyroidism in pregnancy → cretinism in baby.",
              "PTH raises blood Ca²⁺; thyrocalcitonin lowers it.",
              "Adrenal medulla: adrenaline/noradrenaline (fight or flight); cortex: cortisol, aldosterone.",
            ], "Addison's disease = too little adrenal cortex hormone."),
            t("Pancreas, gonads & mechanism", ["insulin", "glucagon", "pancreas", "testosterone", "estrogen", "hormone action", "second messenger"], [
              "Insulin (β-cells) lowers blood glucose; glucagon (α-cells) raises it.",
              "Protein hormones act via membrane receptors and second messengers (cAMP); steroid hormones enter the cell and act on genes.",
            ]),
          ],
        },
      ],
    },
    {
      id: "reproduction",
      title: "Reproduction",
      emoji: "🌸",
      idea: "How flowering plants and humans make the next generation.",
      chapters: [
        {
          chapter: "Sexual Reproduction in Flowering Plants",
          classLevel: "12th",
          idea: "Pollen, ovule, pollination and double fertilisation.",
          topics: [
            t("Stamen & pollen", ["pollen", "anther", "microspor", "tapetum", "stamen"], [
              "Anther is bilobed, dithecous, tetrasporangiate.",
              "Tapetum nourishes developing pollen; exine is made of sporopollenin (most resistant organic material).",
              "Pollen is shed at 2-celled stage in over 60% of angiosperms.",
            ]),
            t("Ovule & embryo sac", ["ovule", "embryo sac", "megaspor", "nucellus", "pistil"], [
              "Monosporic development: 1 functional megaspore → 7-celled, 8-nucleate embryo sac.",
              "Egg apparatus: egg + 2 synergids (filiform apparatus); 3 antipodals; central cell with 2 polar nuclei.",
            ], "7 cells, 8 nuclei."),
            t("Pollination", ["pollination", "autogamy", "geitonogamy", "xenogamy", "cleistogam", "outbreeding"], [
              "Geitonogamy is functionally cross-pollination but genetically self-pollination.",
              "Cleistogamous flowers (Viola, Oxalis, Commelina) never open — assured seed set.",
              "Water pollination: Vallisneria, Hydrilla, Zostera. Yucca has a mutual relationship with a moth.",
            ]),
            t("Double fertilisation & after", ["double fertil", "endosperm", "embryo", "seed", "apomixis", "polyembryony", "parthenocarp"], [
              "Syngamy (male gamete + egg) + triple fusion (male gamete + 2 polar nuclei → 3n endosperm).",
              "Coconut water is free-nuclear endosperm; white kernel is cellular endosperm.",
              "Apomixis = seeds without fertilisation; polyembryony in citrus and mango; parthenocarpy = seedless fruit (banana).",
            ]),
          ],
        },
        {
          chapter: "Human Reproduction",
          classLevel: "12th",
          idea: "Gametes, the menstrual cycle, fertilisation and pregnancy.",
          topics: [
            t("Reproductive systems", ["testis", "seminiferous", "leydig", "sertoli", "ovary", "reproductive system"], [
              "Leydig cells make androgens; Sertoli cells nourish developing sperm.",
              "Testes sit in the scrotum, 2–2.5 °C below body temperature.",
            ]),
            t("Gametogenesis", ["spermatogenesis", "oogenesis", "gametogenesis", "sperm", "ovum"], [
              "One primary spermatocyte → 4 sperm; one primary oocyte → 1 ovum + polar bodies.",
              "Oogenesis starts before birth; primary oocytes stay arrested in prophase I until puberty.",
              "Secondary oocyte is released at ovulation; meiosis II completes only when a sperm enters.",
            ]),
            t("Menstrual cycle", ["menstrual", "lh surge", "ovulation", "corpus luteum", "follicular"], [
              "~28 days; ovulation on day ~14, triggered by the LH surge.",
              "Corpus luteum secretes progesterone to maintain the endometrium.",
            ]),
            t("Fertilisation to birth", ["fertilisation", "implantation", "placenta", "blastocyst", "parturition", "hcg", "lactation"], [
              "Fertilisation happens in the ampullary region of the fallopian tube.",
              "Blastocyst implants; placenta makes hCG, hPL, oestrogen, progesterone.",
              "Parturition is triggered by the foetal ejection reflex; oxytocin drives contractions. Colostrum gives antibodies (IgA).",
            ]),
          ],
        },
        {
          chapter: "Reproductive Health",
          classLevel: "12th",
          idea: "Population control, contraception, STIs and infertility help.",
          topics: [
            t("Contraception", ["contracept", "iud", "pill", "condom", "sterilisation", "vasectomy", "tubectomy"], [
              "IUDs: non-medicated (Lippes loop), copper-releasing (CuT, Multiload 375), hormone-releasing (LNG-20).",
              "Saheli is a non-steroidal weekly pill (CDRI Lucknow).",
              "Vasectomy (male) and tubectomy (female) are terminal methods.",
            ]),
            t("MTP & STIs", ["mtp", "abortion", "sti", "std", "sexually transmitted"], [
              "MTP is relatively safe in the first trimester (up to 12 weeks).",
              "Hepatitis B, genital herpes and HIV are not completely curable.",
            ]),
            t("Infertility & ART", ["infertility", "ivf", "gift", "zift", "icsi", "assisted reproductive", "art"], [
              "ZIFT: zygote (up to 8 cells) into fallopian tube; IUT: embryo with more than 8 cells into uterus.",
              "GIFT: ovum into fallopian tube; ICSI: sperm injected directly into the ovum.",
            ]),
          ],
        },
      ],
    },
    {
      id: "genetics",
      title: "Genetics and Evolution",
      emoji: "🧬",
      idea: "The highest-weightage unit — inheritance, DNA and how species change.",
      chapters: [
        {
          chapter: "Principles of Inheritance and Variation",
          classLevel: "12th",
          idea: "Mendel's laws, their exceptions, and how sex and disease are inherited.",
          topics: [
            t("Mendel's laws", ["mendel", "monohybrid", "dihybrid", "dominance", "segregation", "independent assortment", "test cross"], [
              "Mendel studied 7 pairs of contrasting characters in pea (Pisum sativum).",
              "Monohybrid F2: phenotype 3:1, genotype 1:2:1. Dihybrid F2: 9:3:3:1.",
              "Test cross (with homozygous recessive) gives 1:1 or 1:1:1:1.",
            ], "Ratios to know cold: 3:1, 1:2:1, 9:3:3:1, 1:1."),
            t("Beyond Mendel", ["incomplete dominance", "codominance", "multiple allel", "pleiotrop", "polygenic"], [
              "Incomplete dominance: snapdragon flower colour, F2 1:2:1 for both phenotype and genotype.",
              "Codominance and multiple alleles: ABO blood groups (Iᴬ, Iᴮ, i) — 6 genotypes, 4 phenotypes.",
              "Polygenic: human skin colour. Pleiotropy: phenylketonuria (one gene, many effects).",
            ]),
            t("Chromosomal theory & linkage", ["linkage", "chromosomal theory", "morgan", "recombination", "drosophila"], [
              "Sutton and Boveri: chromosomal theory of inheritance.",
              "Morgan's Drosophila crosses showed linkage; recombination frequency is used to map genes (Sturtevant).",
            ]),
            t("Sex determination", ["sex determination", "xx", "xy", "xo", "zw", "haplodiploid"], [
              "XO: grasshopper; XY: humans, Drosophila; ZW (female heterogametic): birds.",
              "Honey bee: haplodiploid — males (drones) develop from unfertilised eggs.",
            ]),
            t("Genetic disorders", ["genetic disorder", "pedigree", "haemophilia", "colour blind", "sickle", "down", "turner", "klinefelter", "thalassemia"], [
              "X-linked recessive: haemophilia, colour blindness. Autosomal recessive: sickle cell anaemia (Glu → Val at 6th position of β-globin), PKU.",
              "Down's syndrome: trisomy 21. Klinefelter's: 47, XXY. Turner's: 45, X0.",
              "Thalassemia is a quantitative problem (too little globin); sickle cell is qualitative (wrong globin).",
            ]),
          ],
        },
        {
          chapter: "Molecular Basis of Inheritance",
          classLevel: "12th",
          idea: "DNA as the genetic material — copying it, reading it, and controlling it.",
          topics: [
            t("DNA structure & packaging", ["dna structure", "double helix", "nucleosome", "chargaff", "histone", "chromatin"], [
              "Watson and Crick double helix (1953); 10 bp per turn, pitch 3.4 nm.",
              "Chargaff's rule: A = T, G = C; A–T has 2 H-bonds, G–C has 3.",
              "Nucleosome: 8 histones (octamer) + ~200 bp DNA. Euchromatin is active; heterochromatin is inactive.",
            ]),
            t("DNA is the genetic material", ["griffith", "hershey", "chase", "transforming", "genetic material"], [
              "Griffith: transformation in Streptococcus pneumoniae (S and R strains).",
              "Avery, MacLeod, McCarty: transforming principle is DNA.",
              "Hershey–Chase used radioactive ³²P (DNA) and ³⁵S (protein) — DNA entered the bacteria.",
            ]),
            t("Replication", ["replication", "semiconservative", "meselson", "okazaki", "dna polymerase"], [
              "Semiconservative — proved by Meselson and Stahl with ¹⁵N in E. coli.",
              "DNA polymerase works 5'→3'; lagging strand made as Okazaki fragments joined by ligase.",
            ]),
            t("Transcription & genetic code", ["transcription", "rna polymerase", "splicing", "genetic code", "codon", "trna"], [
              "In eukaryotes, RNA pol I → rRNA, II → hnRNA (mRNA), III → tRNA, 5S rRNA, snRNA.",
              "hnRNA is processed: splicing (introns out), capping (5'), tailing (poly-A at 3').",
              "Code is triplet, degenerate, universal, non-overlapping; AUG = start (methionine); UAA, UAG, UGA = stop.",
            ]),
            t("Translation & lac operon", ["translation", "lac operon", "operon", "regulation of gene", "ribosome"], [
              "Translation: ribosome reads mRNA; peptide bond formed by 23S rRNA (a ribozyme) in bacteria.",
              "Lac operon: lactose is the inducer; repressor (i gene) binds the operator when lactose is absent.",
              "Structural genes z (β-galactosidase), y (permease), a (transacetylase).",
            ]),
            t("HGP & DNA fingerprinting", ["human genome", "hgp", "fingerprint", "vntr", "snp"], [
              "Human genome ≈ 3 × 10⁹ bp; under 2% codes for proteins; chromosome 1 has most genes (2968), Y the fewest (231).",
              "DNA fingerprinting uses VNTRs (Alec Jeffreys); used in forensics and paternity tests.",
            ]),
          ],
        },
        {
          chapter: "Evolution",
          classLevel: "12th",
          idea: "Where life came from and how species change over time.",
          topics: [
            t("Origin of life", ["origin of life", "miller", "oparin", "haldane", "abiogenesis"], [
              "Oparin and Haldane: life arose from non-living organic molecules (chemical evolution).",
              "Miller (1953): CH₄, H₂, NH₃, water vapour + electric discharge → amino acids.",
            ]),
            t("Evidence of evolution", ["evidence", "homologous", "analogous", "fossil", "industrial melanism", "convergent", "divergent"], [
              "Homologous organs (divergent evolution): forelimbs of whale, bat, cheetah, human.",
              "Analogous organs (convergent evolution): wings of butterfly and bird; eye of octopus and mammal.",
              "Industrial melanism in peppered moths (England) shows natural selection.",
            ]),
            t("Theories & Hardy-Weinberg", ["darwin", "lamarck", "natural selection", "hardy", "weinberg", "mutation theory", "de vries"], [
              "Darwin: natural selection; Lamarck: use and disuse (giraffe neck); de Vries: mutation (saltation) theory from Oenothera.",
              "Hardy–Weinberg: p² + 2pq + q² = 1 when there's no gene flow, drift, mutation, recombination or selection.",
              "Natural selection can be stabilising, directional or disruptive.",
            ], "p + q = 1 and p² + 2pq + q² = 1."),
            t("Adaptive radiation & human evolution", ["adaptive radiation", "darwin's finches", "human evolution", "homo", "australopithec"], [
              "Darwin's finches (Galapagos) and Australian marsupials show adaptive radiation.",
              "Homo habilis (~650–800 cc brain, didn't eat meat) → Homo erectus (~900 cc, ate meat) → Neanderthal (~1400 cc) → Homo sapiens.",
            ]),
          ],
        },
      ],
    },
    {
      id: "welfare",
      title: "Biology and Human Welfare",
      emoji: "🩺",
      idea: "Diseases, immunity, and microbes that help us.",
      chapters: [
        {
          chapter: "Human Health and Disease",
          classLevel: "12th",
          idea: "Pathogens, the immune system, cancer and drugs.",
          topics: [
            t("Common diseases", ["disease", "malaria", "typhoid", "pneumonia", "ascariasis", "filariasis", "ringworm", "plasmodium"], [
              "Typhoid: Salmonella typhi, Widal test. Pneumonia: Streptococcus pneumoniae, Haemophilus influenzae.",
              "Malaria: Plasmodium; haemozoin causes chill and fever; sexual stage in female Anopheles.",
              "Filariasis (elephantiasis): Wuchereria, spread by Culex mosquito.",
            ]),
            t("Immunity", ["immun", "antibod", "vaccin", "allergy", "autoimmun", "lymphoid"], [
              "Antibody = 4 chains (2 heavy, 2 light), H₂L₂; types IgA, IgM, IgE, IgG, IgD.",
              "Active immunity: body makes antibodies (vaccines); passive: ready-made antibodies (colostrum, antitoxins).",
              "Allergy involves IgE and histamine; primary lymphoid organs are bone marrow and thymus.",
            ]),
            t("AIDS & cancer", ["aids", "hiv", "cancer", "tumor", "carcinogen", "elisa"], [
              "HIV is a retrovirus; infects helper T-cells (TH); diagnosed by ELISA.",
              "Cancer cells lose contact inhibition; metastasis = spread through blood.",
              "Malignant tumours invade; benign ones stay in place.",
            ]),
            t("Drugs & alcohol", ["drug", "opioid", "cannabinoid", "cocaine", "alcohol", "addiction"], [
              "Opioids (heroin/smack) bind opioid receptors in CNS and GI tract; heroin is diacetylmorphine from morphine (Papaver somniferum).",
              "Cannabinoids (Cannabis sativa) affect the cardiovascular system; cocaine (Erythroxylum coca) interferes with dopamine transport.",
            ]),
          ],
        },
        {
          chapter: "Strategies for Enhancement in Food Production",
          classLevel: "12th",
          idea: "Breeding better animals and crops (partly removed from the NEET 2024+ syllabus — check the latest syllabus).",
          topics: [
            t("Animal husbandry & breeding", ["animal husbandry", "breeding", "moet", "apiculture", "fisheries", "inbreeding"], [
              "Inbreeding increases homozygosity; outbreeding can give hybrid vigour.",
              "MOET (Multiple Ovulation Embryo Transfer) improves herds quickly.",
            ]),
            t("Plant breeding & SCP", ["plant breeding", "biofortif", "single cell protein", "tissue culture", "somatic hybrid"], [
              "Biofortification: Atlas 66 (protein-rich wheat).",
              "Tissue culture uses totipotency; pomato is a somatic hybrid.",
              "Single cell protein: Spirulina, Methylophilus methylotrophus.",
            ]),
          ],
        },
        {
          chapter: "Microbes in Human Welfare",
          classLevel: "12th",
          idea: "Microbes in our food, medicine, sewage, fuel and farms.",
          topics: [
            t("Household & industrial products", ["curd", "lactobacillus", "industrial", "antibiotic", "penicillin", "statin", "cyclosporin", "streptokinase"], [
              "Lactobacillus (LAB) turns milk to curd and adds vitamin B₁₂.",
              "Penicillin was discovered by Alexander Fleming from Penicillium notatum.",
              "Cyclosporin A (Trichoderma) — immunosuppressant; statins (Monascus) lower cholesterol; streptokinase (Streptococcus) clears clots.",
            ]),
            t("Sewage treatment", ["sewage", "bod", "activated sludge", "flocs"], [
              "Primary treatment is physical; secondary (biological) uses aerobic microbes forming flocs.",
              "BOD measures organic matter — higher BOD = more polluted water.",
              "Anaerobic sludge digesters produce biogas.",
            ]),
            t("Biogas, biocontrol, biofertilisers", ["biogas", "methanogen", "biocontrol", "biofertil", "bt", "mycorrhiza", "baculovirus"], [
              "Methanogens (Methanobacterium) make biogas (mainly methane) from cattle dung.",
              "Biocontrol: ladybird and dragonflies (pests), Bacillus thuringiensis (caterpillars), Trichoderma (fungi), baculoviruses (Nucleopolyhedrovirus).",
              "Biofertilisers: Rhizobium, Azotobacter, Azospirillum, cyanobacteria, mycorrhiza (Glomus).",
            ]),
          ],
        },
      ],
    },
    {
      id: "biotech",
      title: "Biotechnology",
      emoji: "🧪",
      idea: "Cutting, pasting and copying genes — and what we make with them.",
      chapters: [
        {
          chapter: "Biotechnology — Principles and Processes",
          classLevel: "12th",
          idea: "The tools of genetic engineering and the steps of making recombinant DNA.",
          topics: [
            t("Restriction enzymes", ["restriction", "endonuclease", "ecori", "palindrom", "sticky"], [
              "Molecular scissors; recognise palindromic sequences (e.g. EcoRI: GAATTC).",
              "Naming: EcoRI = Escherichia coli, RY13 strain, first enzyme isolated.",
              "Sticky ends help DNA ligase join fragments.",
            ]),
            t("Cloning vectors", ["vector", "plasmid", "pbr322", "ori", "selectable marker", "insertional inactivation", "ti plasmid"], [
              "pBR322 has ori, rop and antibiotic resistance genes (ampR, tetR).",
              "Insertional inactivation: insert in the β-galactosidase gene → colourless (white) colonies are recombinant (blue-white screening).",
              "Ti plasmid of Agrobacterium tumefaciens is used to transform plants.",
            ]),
            t("Process of rDNA", ["gel electrophoresis", "pcr", "recombinant dna", "bioreactor", "downstream", "competent"], [
              "Gel electrophoresis: DNA moves to the anode; smaller fragments go further; seen with ethidium bromide under UV.",
              "PCR: denaturation, annealing, extension — Taq polymerase (Thermus aquaticus).",
              "Stirred-tank bioreactors are common; downstream processing = separation + purification.",
            ]),
          ],
        },
        {
          chapter: "Biotechnology and Its Applications",
          classLevel: "12th",
          idea: "GM crops, insulin, gene therapy, transgenic animals and the ethics around them.",
          topics: [
            t("Agriculture: Bt & RNAi", ["bt cotton", "cry", "rnai", "meloidogyne", "gm crop", "pest resistant"], [
              "Bt toxin is an inactive protoxin; activated by alkaline gut pH of insects.",
              "cryIAc and cryIIAb control cotton bollworms; cryIAb controls corn borer.",
              "RNAi silences the nematode Meloidogyne incognita in tobacco roots.",
            ]),
            t("Medicine", ["insulin", "gene therapy", "ada", "molecular diagnosis", "eli lilly"], [
              "Eli Lilly (1983) made human insulin as separate A and B chains in E. coli, then joined them with disulphide bonds.",
              "First gene therapy (1990) — ADA deficiency in a 4-year-old girl.",
              "Molecular diagnosis: PCR, ELISA, recombinant DNA probes.",
            ]),
            t("Transgenic animals & ethics", ["transgenic", "rosie", "biopiracy", "geac", "patent"], [
              "Rosie the cow (1997) gave human α-lactalbumin-enriched milk.",
              "GEAC (India) decides on GM research and release.",
              "Biopiracy example: basmati rice patent controversy.",
            ]),
          ],
        },
      ],
    },
    {
      id: "ecology",
      title: "Ecology",
      emoji: "🌍",
      idea: "Organisms, populations, ecosystems and the biodiversity we must protect.",
      chapters: [
        {
          chapter: "Organisms and Populations",
          classLevel: "12th",
          idea: "Population growth and how species interact.",
          topics: [
            t("Population attributes & growth", ["population", "growth", "logistic", "exponential", "carrying capacity", "age pyramid"], [
              "Exponential (J-shaped) growth: dN/dt = rN. Logistic (S-shaped): dN/dt = rN(K − N)/K.",
              "K = carrying capacity; logistic growth is more realistic.",
              "Age pyramids: triangular = growing, bell = stable, urn = declining.",
            ]),
            t("Population interactions", ["interaction", "mutualism", "competition", "predation", "parasitism", "commensalism", "amensalism"], [
              "Mutualism (+/+): lichens, mycorrhiza, fig and wasp. Commensalism (+/0): orchid on mango, barnacles on whale.",
              "Gause's competitive exclusion principle: two species competing for the same resource can't coexist.",
              "Brood parasitism: cuckoo lays eggs in a crow's nest.",
            ]),
            t("Adaptations", ["adaptation", "allen", "conformer", "regulator", "kangaroo rat"], [
              "Allen's rule: mammals in colder climates have shorter ears and limbs.",
              "Kangaroo rat meets water needs by internal fat oxidation.",
              "Most animals are conformers; birds and mammals are regulators.",
            ]),
          ],
        },
        {
          chapter: "Ecosystem",
          classLevel: "12th",
          idea: "Energy flow, productivity, decomposition and ecological pyramids.",
          topics: [
            t("Productivity & decomposition", ["productivity", "gpp", "npp", "decomposition", "detritus"], [
              "NPP = GPP − respiration loss. Ocean productivity is low per area despite its size.",
              "Decomposition: fragmentation → leaching → catabolism → humification → mineralisation.",
              "Warm and moist conditions speed decomposition; lignin and chitin slow it.",
            ]),
            t("Energy flow & pyramids", ["energy flow", "10% law", "pyramid", "food chain", "trophic"], [
              "Only ~10% of energy passes to the next trophic level (Lindeman).",
              "Pyramid of energy is always upright; pyramid of biomass in the sea is inverted.",
              "Pyramid of numbers in a tree ecosystem can be inverted.",
            ], "Energy pyramid — never upside down."),
            t("Succession", ["succession", "pioneer", "climax", "xerarch", "hydrarch"], [
              "Primary succession starts on bare rock (lichens are pioneers); secondary starts on disturbed soil (faster).",
              "Both xerarch and hydrarch successions move toward a mesic climax.",
            ]),
          ],
        },
        {
          chapter: "Biodiversity and Conservation",
          classLevel: "12th",
          idea: "Patterns of biodiversity, why it's lost and how we protect it.",
          topics: [
            t("Patterns of biodiversity", ["biodiversity", "species-area", "latitudinal", "rivet popper", "megadiverse"], [
              "Diversity decreases from equator to poles; tropics are richest.",
              "Species–area relation (Humboldt): log S = log C + Z log A; Z ≈ 0.1–0.2, steeper (0.6–1.2) for whole continents.",
              "India has ~2.4% of world land but ~8.1% of species diversity — one of 12 megadiversity countries.",
            ]),
            t("Loss of biodiversity", ["loss of biodiversity", "evil quartet", "habitat loss", "alien species", "extinction", "co-extinction"], [
              "The 'Evil Quartet': habitat loss (main cause), over-exploitation, alien species invasion, co-extinctions.",
              "Nile perch in Lake Victoria wiped out over 200 cichlid fish species; Parthenium, Lantana, water hyacinth are invasive.",
            ]),
            t("Conservation", ["conservation", "in situ", "ex situ", "hotspot", "sacred grove", "biosphere reserve"], [
              "In situ: hotspots (India has parts of Western Ghats–Sri Lanka, Indo-Burma, Himalaya), national parks, biosphere reserves, sacred groves.",
              "Ex situ: zoos, botanical gardens, seed banks, cryopreservation.",
              "Earth Summit (Rio, 1992) and World Summit (Johannesburg, 2002) on biodiversity.",
            ]),
          ],
        },
      ],
    },
  ],
};

// Flat helpers used by the page.
export const allChapters = () => ZOOM_BIOLOGY.units.flatMap((u) => u.chapters.map((c) => ({ ...c, unitId: u.id })));
export const keyOf = (s) => String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");
