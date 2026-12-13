// YNeet Zoom Map — Chemistry. Same shape as zoomBiology.js.
// Chapter names MUST match backend/src/utils/weightage.js (BASELINE).
// Some chapters here were cut from the NEET syllabus from 2024 — the map marks
// them; check the latest NTA syllabus. AI-drafted from NCERT — review before promoting.

const t = (title, match, facts, hook) => ({ title, match, facts, hook });
const CUT = " (Reduced or removed in the NEET 2024+ syllabus — check the latest NTA syllabus.)";

export const ZOOM_CHEMISTRY = {
  title: "Chemistry",
  idea: "45 of the 180 NEET questions. Zoom from the whole subject down to a single reaction.",
  units: [
    {
      id: "atoms",
      title: "Atoms, Moles & Bonding",
      emoji: "⚛️",
      idea: "The foundations: moles, atomic structure, the periodic table and bonds.",
      chapters: [
        {
          chapter: "Some Basic Concepts of Chemistry",
          classLevel: "11th",
          idea: "Moles, formulas and stoichiometry — the counting tools of chemistry.",
          topics: [
            t("Mole concept", ["mole", "avogadro", "molar mass"], [
              "1 mole = 6.022 × 10²³ particles; 1 mole of an ideal gas occupies 22.7 L at STP (273.15 K, 1 bar).",
              "Moles = mass ÷ molar mass.",
            ]),
            t("Concentration terms", ["molarity", "molality", "mole fraction", "concentration", "normality"], [
              "Molarity M = moles of solute per litre of solution (changes with temperature).",
              "Molality m = moles of solute per kg of solvent (doesn't change with temperature).",
              "Mole fractions of all components add up to 1.",
            ], "Molality uses kg of solvent → temperature-proof."),
            t("Formulas & limiting reagent", ["empirical", "molecular formula", "limiting reagent", "stoichiometr"], [
              "Molecular formula = n × empirical formula, where n = molar mass ÷ empirical formula mass.",
              "The limiting reagent is used up first and decides how much product forms.",
            ]),
          ],
        },
        {
          chapter: "Structure of Atom",
          classLevel: "11th",
          idea: "From Bohr's orbits to quantum numbers and orbitals.",
          topics: [
            t("Bohr model & spectra", ["bohr", "hydrogen spectrum", "spectral", "energy level"], [
              "Eₙ = −13.6 Z²/n² eV; rₙ = 0.529 n²/Z Å.",
              "Lyman series is UV, Balmer visible, Paschen infrared.",
            ]),
            t("Dual nature & uncertainty", ["de broglie", "heisenberg", "uncertainty", "dual nature", "photoelectric"], [
              "de Broglie: λ = h/mv.",
              "Heisenberg: Δx × Δp ≥ h/4π — can't know exact position and momentum together.",
            ]),
            t("Quantum numbers & configuration", ["quantum number", "orbital", "aufbau", "hund", "pauli", "electronic configuration", "node"], [
              "n (shell), l (0 to n − 1: s, p, d, f), mₗ (−l to +l), mₛ (±½).",
              "Radial nodes = n − l − 1; angular nodes = l.",
              "Exceptions: Cr = [Ar]3d⁵4s¹ and Cu = [Ar]3d¹⁰4s¹ (half-filled and full d are more stable).",
            ], "Nodes: total n − 1, angular l, radial n − l − 1."),
          ],
        },
        {
          chapter: "Classification of Elements and Periodicity in Properties",
          classLevel: "11th",
          idea: "How the periodic table is arranged and how properties change across it.",
          topics: [
            t("Modern periodic law", ["periodic law", "periodic table", "mendeleev", "iupac name", "block"], [
              "Modern periodic law: properties are a periodic function of atomic number.",
              "18 groups, 7 periods; s, p, d, f blocks.",
              "Elements with Z > 100 get temporary IUPAC names (e.g. 101 = Unnilunium).",
            ]),
            t("Periodic trends", ["atomic radius", "ionisation", "ionization", "electron gain", "electronegativity", "trend"], [
              "Across a period: atomic radius decreases; ionisation enthalpy and electronegativity increase.",
              "Down a group: atomic radius increases; ionisation enthalpy decreases.",
              "Exceptions: IE of N > O and Be > B (stable half-filled / full subshells). Most negative electron gain enthalpy: Cl, not F.",
            ], "Fluorine: most electronegative. Chlorine: highest electron affinity."),
          ],
        },
        {
          chapter: "Chemical Bonding and Molecular Structure",
          classLevel: "11th",
          idea: "Why atoms bond and what shape the molecules take.",
          topics: [
            t("Ionic & covalent bonding", ["ionic", "covalent", "lattice", "fajan", "octet", "formal charge"], [
              "Fajans' rule: small, highly charged cations and large anions make bonds more covalent.",
              "Formal charge = valence electrons − non-bonding electrons − ½ bonding electrons.",
            ]),
            t("VSEPR & hybridisation", ["vsepr", "hybridi", "shape", "geometry", "bond angle"], [
              "sp linear (180°), sp² trigonal planar (120°), sp³ tetrahedral (109.5°), sp³d trigonal bipyramidal, sp³d² octahedral.",
              "Lone pairs shrink bond angles: CH₄ 109.5° > NH₃ 107° > H₂O 104.5°.",
              "XeF₂ linear, XeF₄ square planar, SF₄ see-saw, ClF₃ T-shaped.",
            ]),
            t("MO theory & H-bonding", ["molecular orbital", "bond order", "paramagnetic", "hydrogen bond", "dipole moment"], [
              "Bond order = ½(bonding − antibonding electrons); higher order → shorter, stronger bond.",
              "O₂ is paramagnetic (two unpaired electrons); N₂ has bond order 3.",
              "Intramolecular H-bond in o-nitrophenol lowers its boiling point vs p-nitrophenol. BF₃, CO₂, CH₄ have zero dipole moment.",
            ]),
          ],
        },
      ],
    },
    {
      id: "physical1",
      title: "Physical Chemistry — Class 11",
      emoji: "🔥",
      idea: "Gases, energy changes, equilibrium and redox.",
      chapters: [
        {
          chapter: "States of Matter",
          classLevel: "11th",
          idea: "Gas laws and real gases." + CUT,
          topics: [
            t("Gas laws", ["gas law", "ideal gas", "boyle", "charles", "dalton", "graham"], [
              "PV = nRT; R = 8.314 J mol⁻¹ K⁻¹ = 0.0821 L atm mol⁻¹ K⁻¹.",
              "Dalton's law: total pressure = sum of partial pressures. Graham's law: rate ∝ 1/√M.",
            ]),
            t("Real gases", ["real gas", "van der waals", "compressibility", "critical"], [
              "van der Waals: 'a' corrects for attraction, 'b' for molecular volume.",
              "Compressibility factor Z = PV/nRT; Z = 1 for ideal gases.",
            ]),
          ],
        },
        {
          chapter: "Thermodynamics",
          classLevel: "11th",
          idea: "Enthalpy, entropy and Gibbs energy decide whether reactions happen.",
          topics: [
            t("First law & enthalpy", ["first law", "enthalpy", "internal energy", "hess", "work"], [
              "ΔU = q + w (chemistry sign convention: work done on the system is positive).",
              "ΔH = ΔU + Δn_g RT.",
              "Hess's law: total enthalpy change is the same whatever the route.",
            ]),
            t("Entropy & Gibbs energy", ["entropy", "gibbs", "spontane", "second law"], [
              "ΔG = ΔH − TΔS; reaction is spontaneous when ΔG < 0.",
              "ΔH < 0 and ΔS > 0 → spontaneous at all temperatures.",
              "ΔG° = −RT ln K.",
            ]),
            t("State & path functions", ["state function", "extensive", "intensive", "bond enthalpy"], [
              "State functions: U, H, S, G, P, V, T. Path functions: q, w.",
              "Extensive properties depend on amount (mass, volume, H); intensive don't (T, P, density).",
            ]),
          ],
        },
        {
          chapter: "Equilibrium",
          classLevel: "11th",
          idea: "Chemical and ionic equilibrium — Le Chatelier, pH, buffers, Ksp.",
          topics: [
            t("Chemical equilibrium", ["equilibrium constant", "le chatelier", "kp", "kc", "chemical equilibrium"], [
              "Kp = Kc(RT)^Δn.",
              "Le Chatelier: the system shifts to undo a change. A catalyst doesn't change K.",
              "Only temperature changes the value of K.",
            ]),
            t("Acids, bases & pH", ["ph", "acid", "base", "ionic product", "hydrolysis", "pka"], [
              "pH = −log[H⁺]; Kw = 10⁻¹⁴ at 25 °C, so pH + pOH = 14.",
              "Lewis acids accept electron pairs (BF₃, AlCl₃).",
              "Salt of strong acid + weak base gives an acidic solution (NH₄Cl).",
            ]),
            t("Buffers & solubility", ["buffer", "solubility product", "ksp", "common ion", "henderson"], [
              "Henderson equation: pH = pKa + log([salt]/[acid]).",
              "Precipitation occurs when ionic product > Ksp.",
              "Common ion effect lowers solubility.",
            ]),
          ],
        },
        {
          chapter: "Redox Reactions",
          classLevel: "11th",
          idea: "Oxidation numbers and balancing redox equations.",
          topics: [
            t("Oxidation number", ["oxidation number", "oxidation state", "oxidising", "reducing", "redox"], [
              "Oxidation = loss of electrons (ON increases); reduction = gain (ON decreases).",
              "Disproportionation: the same element is oxidised and reduced (e.g. H₂O₂ → H₂O + O₂).",
              "O is −1 in peroxides, +2 in OF₂.",
            ], "OIL RIG: Oxidation Is Loss, Reduction Is Gain."),
            t("Balancing & equivalents", ["balancing", "half reaction", "n-factor", "equivalent"], [
              "Balance by ion-electron (half-reaction) or oxidation-number method.",
              "KMnO₄ n-factor: 5 in acid (→ Mn²⁺), 3 in neutral (→ MnO₂), 1 in strong base (→ MnO₄²⁻).",
            ]),
          ],
        },
      ],
    },
    {
      id: "physical2",
      title: "Physical Chemistry — Class 12",
      emoji: "🔋",
      idea: "Solutions, electrochemistry, rates (and the solid state).",
      chapters: [
        {
          chapter: "Solid State",
          classLevel: "12th",
          idea: "Crystal lattices, packing and defects." + CUT,
          topics: [
            t("Unit cells & packing", ["unit cell", "packing", "fcc", "bcc", "ccp", "hcp", "void"], [
              "Atoms per cell: simple cubic 1, bcc 2, fcc 4.",
              "Packing efficiency: sc 52.4%, bcc 68%, fcc/hcp 74%.",
              "In ccp with N atoms: N octahedral and 2N tetrahedral voids.",
            ]),
            t("Defects", ["defect", "schottky", "frenkel", "f-centre"], [
              "Schottky defect lowers density (NaCl); Frenkel defect doesn't (AgCl, ZnS).",
              "F-centres (electrons in anion vacancies) give colour.",
            ]),
          ],
        },
        {
          chapter: "Solutions",
          classLevel: "12th",
          idea: "Raoult's law, deviations and colligative properties.",
          topics: [
            t("Raoult's law & deviations", ["raoult", "ideal solution", "deviation", "azeotrope", "henry", "vapour pressure"], [
              "Raoult's law: pₐ = xₐ pₐ°. Henry's law: p = K_H x (higher K_H = less soluble gas).",
              "Positive deviation: ethanol + water (minimum boiling azeotrope); negative: HNO₃ + water, chloroform + acetone.",
            ]),
            t("Colligative properties", ["colligative", "boiling point elevation", "freezing point", "osmotic", "van't hoff", "relative lowering"], [
              "Depend only on the number of solute particles: ΔT_b = iK_b m, ΔT_f = iK_f m, π = iCRT.",
              "Osmotic pressure is best for finding molar masses of proteins and polymers.",
              "van't Hoff factor i > 1 for dissociation (NaCl ≈ 2), < 1 for association (acetic acid in benzene).",
            ]),
          ],
        },
        {
          chapter: "Electrochemistry",
          classLevel: "12th",
          idea: "Cells, electrode potentials, conductance and electrolysis.",
          topics: [
            t("Cells & EMF", ["emf", "nernst", "galvanic", "electrode potential", "cell potential", "daniell"], [
              "E°cell = E°cathode − E°anode; ΔG° = −nFE°.",
              "Nernst: E = E° − (0.059/n) log Q at 298 K.",
              "Higher (more positive) reduction potential = stronger oxidising agent.",
            ]),
            t("Conductance", ["conductance", "conductivity", "kohlrausch", "molar conductivity"], [
              "Conductivity falls on dilution; molar conductivity rises.",
              "Kohlrausch's law: Λ°m = sum of the ions' limiting molar conductivities — used for weak electrolytes.",
            ]),
            t("Electrolysis & batteries", ["electrolysis", "faraday", "battery", "fuel cell", "corrosion"], [
              "Faraday's first law: m = ZIt; 1 F = 96,500 C per mole of electrons.",
              "Lead storage battery is secondary; H₂–O₂ fuel cell used in Apollo.",
              "Rusting is electrochemical; galvanising (Zn coating) protects iron.",
            ]),
          ],
        },
        {
          chapter: "Chemical Kinetics",
          classLevel: "12th",
          idea: "How fast reactions go, and what speeds them up.",
          topics: [
            t("Rate law & order", ["rate law", "order", "molecularity", "rate constant", "rate of reaction"], [
              "Order is found by experiment and can be zero or a fraction; molecularity is always a whole number.",
              "Units of k: zero order mol L⁻¹ s⁻¹, first order s⁻¹, second order L mol⁻¹ s⁻¹.",
            ]),
            t("Integrated rate & half-life", ["half life", "first order", "zero order", "integrated"], [
              "First order: k = (2.303/t) log([R]₀/[R]); t½ = 0.693/k (independent of concentration).",
              "Zero order: t½ = [R]₀/2k.",
            ], "First-order half-life never depends on how much you start with."),
            t("Arrhenius & temperature", ["arrhenius", "activation energy", "temperature", "catalyst"], [
              "k = A e^(−Ea/RT); rate roughly doubles for a 10 °C rise.",
              "A catalyst lowers Ea but doesn't change ΔH or the equilibrium.",
            ]),
          ],
        },
        {
          chapter: "Surface Chemistry",
          classLevel: "12th",
          idea: "Adsorption, catalysis and colloids." + CUT,
          topics: [
            t("Adsorption", ["adsorption", "freundlich", "physisorption", "chemisorption"], [
              "Physisorption: weak van der Waals forces, multilayer, reversible. Chemisorption: chemical bonds, monolayer.",
              "Freundlich isotherm: x/m = kp^(1/n).",
            ]),
            t("Colloids", ["colloid", "tyndall", "brownian", "coagulation", "hardy-schulze", "emulsion"], [
              "Tyndall effect: colloids scatter light.",
              "Hardy–Schulze rule: higher charge on the coagulating ion → stronger coagulation.",
            ]),
          ],
        },
      ],
    },
    {
      id: "inorganic",
      title: "Inorganic Chemistry",
      emoji: "🧪",
      idea: "The elements block by block — mostly NCERT line-by-line facts.",
      chapters: [
        {
          chapter: "Hydrogen",
          classLevel: "11th",
          idea: "Isotopes, water, hard water and hydrogen peroxide." + CUT,
          topics: [
            t("Hydrogen & water", ["hydrogen", "isotope", "hard water", "heavy water", "hydrogen peroxide"], [
              "Isotopes: protium, deuterium, tritium (radioactive).",
              "Temporary hardness (bicarbonates) is removed by boiling; permanent (chlorides, sulphates) needs washing soda or ion exchange.",
              "H₂O₂ acts as both oxidising and reducing agent; stored in wax-lined bottles.",
            ]),
          ],
        },
        {
          chapter: "The s-Block Elements",
          classLevel: "11th",
          idea: "Alkali and alkaline earth metals and their compounds." + CUT,
          topics: [
            t("Group 1 & 2 trends", ["alkali", "alkaline earth", "s-block", "flame"], [
              "Lithium and beryllium behave unusually; Li shows a diagonal relationship with Mg.",
              "Alkali metals dissolve in liquid ammonia giving blue, conducting solutions.",
              "Flame colours: Li crimson, Na yellow, K violet, Ca brick red, Sr crimson, Ba apple green.",
            ]),
            t("Important compounds", ["washing soda", "baking soda", "plaster of paris", "solvay", "quicklime"], [
              "Solvay process makes Na₂CO₃ (can't be used for K₂CO₃).",
              "Plaster of Paris: CaSO₄·½H₂O.",
            ]),
          ],
        },
        {
          chapter: "The p-Block Elements (Group 13 & 14)",
          classLevel: "11th",
          idea: "Boron, aluminium and carbon families." + CUT,
          topics: [
            t("Group 13", ["boron", "borax", "diborane", "aluminium", "inert pair"], [
              "Inert pair effect: Tl is more stable in +1 than +3.",
              "Boric acid is a weak monobasic Lewis acid. Diborane has 3-centre-2-electron (banana) bonds.",
            ]),
            t("Group 14", ["carbon", "silicon", "allotrope", "silicone", "fullerene", "catenation"], [
              "Carbon shows the most catenation; allotropes include diamond, graphite, fullerenes.",
              "CO is toxic (binds haemoglobin); silicones are water-repellent polymers.",
            ]),
          ],
        },
        {
          chapter: "General Principles and Processes of Isolation of Elements",
          classLevel: "12th",
          idea: "Metallurgy — concentrating ores and extracting metals." + CUT,
          topics: [
            t("Metallurgy", ["metallurgy", "ore", "froth flotation", "roasting", "calcination", "ellingham", "refining"], [
              "Froth flotation concentrates sulphide ores.",
              "Calcination (no air) for carbonates; roasting (in air) for sulphides.",
              "Ellingham diagram shows which reducing agent works; zone refining makes ultra-pure Si and Ge.",
            ]),
          ],
        },
        {
          chapter: "The p-Block Elements (Group 15–18)",
          classLevel: "12th",
          idea: "Nitrogen, oxygen, halogen and noble gas families.",
          topics: [
            t("Group 15", ["nitrogen", "phosphorus", "ammonia", "nitric acid", "group 15", "haber", "ostwald"], [
              "Haber process: ammonia from N₂ + H₂ (iron catalyst). Ostwald process: nitric acid.",
              "Basic strength of hydrides: NH₃ > PH₃ > AsH₃ > SbH₃.",
              "White phosphorus is more reactive than red (stored under water).",
            ]),
            t("Group 16", ["oxygen", "sulphur", "sulfur", "ozone", "sulphuric acid", "contact process", "group 16"], [
              "Contact process makes H₂SO₄ (V₂O₅ catalyst).",
              "Ozone is a strong oxidiser; H₂O is a liquid while H₂S is a gas (H-bonding).",
            ]),
            t("Group 17 & 18", ["halogen", "chlorine", "interhalogen", "noble gas", "xenon", "group 17", "group 18"], [
              "Fluorine is the strongest oxidising agent; acidic strength: HI > HBr > HCl > HF.",
              "Xenon fluorides: XeF₂ linear, XeF₄ square planar, XeF₆ distorted octahedral.",
              "Bond energy: Cl₂ > Br₂ > F₂ > I₂ (F₂ is low due to lone-pair repulsion).",
            ]),
          ],
        },
        {
          chapter: "The d- and f-Block Elements",
          classLevel: "12th",
          idea: "Transition metals, KMnO₄ and K₂Cr₂O₇, and the lanthanides.",
          topics: [
            t("Transition metal properties", ["transition", "d-block", "magnetic moment", "colour", "oxidation state", "catalyst"], [
              "Variable oxidation states, coloured ions, catalysis and paramagnetism come from partly filled d orbitals.",
              "Spin-only magnetic moment μ = √(n(n + 2)) BM.",
              "Mn shows the most oxidation states in the 3d series (+2 to +7).",
            ]),
            t("KMnO₄ & K₂Cr₂O₇", ["kmno4", "permanganate", "dichromate", "chromate"], [
              "Chromate (yellow) ⇌ dichromate (orange) depending on pH.",
              "Both are strong oxidising agents in acid.",
            ]),
            t("Lanthanides & actinides", ["lanthan", "actin", "f-block", "lanthanide contraction"], [
              "Lanthanide contraction makes Zr and Hf almost the same size.",
              "Lanthanides mostly show +3; actinides show more oxidation states and are radioactive.",
            ]),
          ],
        },
        {
          chapter: "Coordination Compounds",
          classLevel: "12th",
          idea: "Complexes — naming, isomerism and bonding theories.",
          topics: [
            t("Werner's theory & naming", ["werner", "ligand", "nomenclature", "coordination number", "denticity", "chelate"], [
              "Primary valency = oxidation state (ionisable); secondary = coordination number.",
              "EDTA is hexadentate; ethylenediamine is bidentate. Chelates are extra stable.",
            ]),
            t("Isomerism", ["isomerism", "geometrical", "optical", "linkage", "ionisation isomer"], [
              "Linkage isomerism needs ambidentate ligands (NO₂⁻/ONO⁻, SCN⁻/NCS⁻).",
              "[MA₂B₂] square planar shows cis–trans; tetrahedral doesn't.",
            ]),
            t("VBT & CFT", ["valence bond", "crystal field", "cft", "vbt", "spectrochemical", "low spin", "high spin"], [
              "Strong field ligands (CN⁻, CO) pair electrons → low spin. Weak field (F⁻, Cl⁻, H₂O) → high spin.",
              "Spectrochemical series: I⁻ < Br⁻ < Cl⁻ < F⁻ < OH⁻ < H₂O < NH₃ < en < CN⁻ < CO.",
              "Tetrahedral splitting Δt ≈ 4/9 Δo, so tetrahedral complexes are usually high spin.",
            ]),
          ],
        },
      ],
    },
    {
      id: "organic1",
      title: "Organic Chemistry — Basics",
      emoji: "🧬",
      idea: "Electron effects, mechanisms, hydrocarbons and halogen compounds.",
      chapters: [
        {
          chapter: "Organic Chemistry — Some Basic Principles and Techniques",
          classLevel: "11th",
          idea: "Naming, isomers and the electron effects behind every reaction.",
          topics: [
            t("IUPAC & isomerism", ["iupac", "nomenclature", "isomer"], [
              "Structural isomers: chain, position, functional group, metamerism. Stereoisomers: geometrical and optical.",
              "Principal functional group gets the lowest locant.",
            ]),
            t("Electronic effects", ["inductive", "resonance", "hyperconjugation", "electromeric", "mesomeric"], [
              "−I groups: NO₂ > CN > COOH > F > Cl…; +I: alkyl groups.",
              "Hyperconjugation explains carbocation stability: 3° > 2° > 1° > methyl.",
              "Resonance (mesomeric) effect works through π bonds; inductive through σ bonds.",
            ]),
            t("Intermediates & purification", ["carbocation", "carbanion", "free radical", "nucleophile", "electrophile", "purification", "chromatography", "lassaigne"], [
              "Carbocations are sp², planar; carbanions are sp³, pyramidal.",
              "Lassaigne's test detects N, S, halogens (sodium fusion extract).",
              "Distillation for liquids with different boiling points; chromatography for mixtures.",
            ]),
          ],
        },
        {
          chapter: "Hydrocarbons",
          classLevel: "11th",
          idea: "Alkanes, alkenes, alkynes and benzene.",
          topics: [
            t("Alkanes", ["alkane", "wurtz", "conformation", "free radical halogenation"], [
              "Wurtz reaction joins alkyl halides with Na in dry ether.",
              "Ethane: staggered conformation is more stable than eclipsed.",
            ]),
            t("Alkenes & alkynes", ["alkene", "alkyne", "markovnikov", "ozonolysis", "peroxide effect", "addition"], [
              "Markovnikov: H goes to the carbon with more H. With HBr + peroxide, anti-Markovnikov (Kharasch effect).",
              "Ozonolysis splits C=C into carbonyl compounds.",
              "Terminal alkynes are acidic (sp carbon) and react with Na.",
            ]),
            t("Aromatic hydrocarbons", ["benzene", "aromatic", "huckel", "electrophilic substitution", "friedel"], [
              "Hückel's rule: aromatic if planar, cyclic, with (4n + 2) π electrons.",
              "Benzene prefers electrophilic substitution: nitration, sulphonation, halogenation, Friedel–Crafts.",
              "−OH, −NH₂, −CH₃ direct ortho/para; −NO₂, −CHO, −COOH direct meta.",
            ]),
          ],
        },
        {
          chapter: "Haloalkanes and Haloarenes",
          classLevel: "12th",
          idea: "SN1 vs SN2, elimination, and why aryl halides resist substitution.",
          topics: [
            t("SN1 & SN2", ["sn1", "sn2", "substitution", "nucleophilic"], [
              "SN2: one step, inversion of configuration, fastest for 1° halides.",
              "SN1: via carbocation, racemisation, fastest for 3° halides.",
              "Reactivity of R–X: R–I > R–Br > R–Cl > R–F.",
            ], "SN2 = 2 molecules in the slow step, backside attack, flips like an umbrella."),
            t("Elimination & haloarenes", ["elimination", "saytzeff", "zaitsev", "haloarene", "aryl halide"], [
              "Saytzeff rule: the more substituted alkene is the major product.",
              "Aryl halides resist nucleophilic substitution (partial double bond, sp² carbon); −NO₂ at o/p helps.",
            ]),
            t("Named reactions & uses", ["wurtz-fittig", "fittig", "finkelstein", "swarts", "ddt", "chloroform"], [
              "Finkelstein: R–Cl/Br + NaI in acetone → R–I. Swarts: alkyl fluorides with AgF/Hg₂F₂.",
              "Chloroform is stored in dark bottles (forms poisonous phosgene in light).",
            ]),
          ],
        },
      ],
    },
    {
      id: "organic2",
      title: "Organic Chemistry — Functional Groups",
      emoji: "🧫",
      idea: "Alcohols, carbonyls, acids and amines — the most-asked organic chapters.",
      chapters: [
        {
          chapter: "Alcohols, Phenols and Ethers",
          classLevel: "12th",
          idea: "Preparation, acidity and tests for –OH and –O– compounds.",
          topics: [
            t("Alcohols", ["alcohol", "lucas", "dehydration", "hydroboration"], [
              "Lucas test: 3° turbid immediately, 2° in ~5 min, 1° not at room temperature.",
              "Hydroboration–oxidation gives anti-Markovnikov alcohols.",
            ]),
            t("Phenols", ["phenol", "kolbe", "reimer", "acidity of phenol"], [
              "Phenol is more acidic than alcohols (phenoxide is resonance-stabilised); −NO₂ increases acidity.",
              "Kolbe's reaction → salicylic acid; Reimer–Tiemann → salicylaldehyde.",
            ]),
            t("Ethers", ["ether", "williamson"], [
              "Williamson synthesis: alkoxide + 1° alkyl halide (SN2).",
              "Anisole + HI gives phenol + methyl iodide.",
            ]),
          ],
        },
        {
          chapter: "Aldehydes, Ketones and Carboxylic Acids",
          classLevel: "12th",
          idea: "Nucleophilic addition, named reactions and acid strength.",
          topics: [
            t("Nucleophilic addition", ["nucleophilic addition", "carbonyl", "reactivity of aldehyde"], [
              "Aldehydes are more reactive than ketones (less steric hindrance, less +I).",
              "HCHO is the most reactive carbonyl compound.",
            ]),
            t("Named reactions", ["aldol", "cannizzaro", "clemmensen", "wolff", "rosenmund", "stephen", "etard", "haloform", "hvz"], [
              "Aldol needs α-H; Cannizzaro needs no α-H (HCHO, benzaldehyde).",
              "Clemmensen (Zn-Hg/HCl) and Wolff–Kishner (NH₂NH₂/KOH) reduce C=O to CH₂.",
              "Rosenmund reduction: acid chloride → aldehyde (Pd/BaSO₄).",
            ], "No α-H → Cannizzaro."),
            t("Tests & acid strength", ["tollens", "fehling", "carboxylic acid", "acidity", "iodoform"], [
              "Tollens' (silver mirror) and Fehling's tests identify aldehydes; ketones don't react (except α-hydroxy ketones).",
              "Electron-withdrawing groups raise acid strength: F₃CCOOH > Cl₃CCOOH > CH₃COOH.",
              "Iodoform test: methyl ketones and ethanol.",
            ]),
          ],
        },
        {
          chapter: "Amines",
          classLevel: "12th",
          idea: "Basicity, preparation and diazonium salts.",
          topics: [
            t("Basicity", ["basicity", "basic strength", "pkb", "amine"], [
              "In water: (C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ > NH₃; for methyl: (CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃.",
              "Aniline is weaker than ammonia (lone pair delocalised into the ring).",
            ]),
            t("Preparation & tests", ["gabriel", "hofmann", "carbylamine", "hinsberg", "preparation of amine"], [
              "Gabriel phthalimide makes only 1° aliphatic amines (not aniline).",
              "Hofmann bromamide: amide → amine with one carbon less.",
              "Carbylamine test (bad smell) for 1° amines; Hinsberg's reagent separates 1°, 2°, 3°.",
            ]),
            t("Diazonium salts", ["diazonium", "sandmeyer", "coupling", "diazotisation"], [
              "Aniline + NaNO₂/HCl at 0–5 °C → benzenediazonium chloride.",
              "Sandmeyer: Cu₂Cl₂/HCl → chlorobenzene; coupling with phenol gives orange azo dye.",
            ]),
          ],
        },
      ],
    },
    {
      id: "everyday",
      title: "Biomolecules & Everyday Chemistry",
      emoji: "💊",
      idea: "Chemistry of life, plastics and medicines.",
      chapters: [
        {
          chapter: "Biomolecules",
          classLevel: "12th",
          idea: "Carbohydrates, proteins, vitamins and nucleic acids.",
          topics: [
            t("Carbohydrates", ["carbohydrate", "glucose", "sucrose", "reducing sugar", "starch", "anomer"], [
              "Sucrose is non-reducing (glycosidic link between both reducing ends); maltose and lactose are reducing.",
              "Glucose's pentaacetate doesn't react with hydroxylamine — shows it has a cyclic structure.",
              "Starch = amylose (water-soluble, 15–20%) + amylopectin (branched).",
            ]),
            t("Proteins", ["protein", "amino acid", "denaturation", "peptide", "zwitterion"], [
              "Amino acids exist as zwitterions.",
              "Denaturation destroys 2° and 3° structure but not the 1° sequence (boiled egg).",
            ]),
            t("Vitamins & nucleic acids", ["vitamin", "nucleic acid", "dna", "rna", "hormone"], [
              "Fat-soluble vitamins: A, D, E, K (stored in the body). B and C are water-soluble.",
              "DNA has deoxyribose and thymine; RNA has ribose and uracil.",
              "Vitamin deficiencies: A night blindness, D rickets, C scurvy, B₁ beriberi, K slow clotting.",
            ], "Fat-soluble: A, D, E, K."),
          ],
        },
        {
          chapter: "Polymers",
          classLevel: "12th",
          idea: "Addition and condensation polymers and their monomers." + CUT,
          topics: [
            t("Types & examples", ["polymer", "nylon", "bakelite", "teflon", "biodegradable", "rubber", "vulcanis"], [
              "Nylon-6,6: hexamethylenediamine + adipic acid (condensation). Teflon: tetrafluoroethene (addition).",
              "Bakelite is thermosetting; PHBV and nylon-2-nylon-6 are biodegradable.",
              "Vulcanisation cross-links rubber with sulphur.",
            ]),
          ],
        },
        {
          chapter: "Chemistry in Everyday Life",
          classLevel: "12th",
          idea: "Drugs, food chemicals and detergents." + CUT,
          topics: [
            t("Drugs & food chemicals", ["drug", "antacid", "antibiotic", "analgesic", "antiseptic", "sweetener", "detergent"], [
              "Antacids (ranitidine, cimetidine) cut stomach acid; antihistamines treat allergy.",
              "Aspartame is unstable at cooking temperature.",
              "Cationic detergents are germicidal; branched hydrocarbon chains make detergents non-biodegradable.",
            ]),
          ],
        },
      ],
    },
  ],
};
