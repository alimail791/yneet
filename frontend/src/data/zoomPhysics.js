// YNeet Zoom Map — Physics. Same shape as zoomBiology.js.
// Chapter names MUST match backend/src/utils/weightage.js (BASELINE).
// AI-drafted from NCERT — have a teacher review before promoting it.

const t = (title, match, facts, hook) => ({ title, match, facts, hook });

export const ZOOM_PHYSICS = {
  title: "Physics",
  idea: "45 of the 180 NEET questions. Zoom from the whole subject down to a single formula.",
  units: [
    {
      id: "mechanics",
      title: "Mechanics",
      emoji: "🚀",
      idea: "Motion, forces, energy, rotation and gravity — the biggest Physics block.",
      chapters: [
        {
          chapter: "Physical World and Measurement",
          classLevel: "11th",
          idea: "Units, dimensions and errors — the grammar of Physics.",
          topics: [
            t("Units & dimensions", ["unit", "dimension", "si unit"], [
              "7 SI base units: metre, kilogram, second, ampere, kelvin, mole, candela.",
              "Dimensional analysis checks equations and converts units, but can't find pure-number constants (like ½ or 2π).",
              "Dimensionally identical: work, energy and torque [ML²T⁻²]; impulse and momentum [MLT⁻¹].",
            ]),
            t("Errors & significant figures", ["error", "significant", "accuracy", "precision"], [
              "Relative error of a product or quotient = sum of relative errors; for xⁿ it's n × relative error of x.",
              "Absolute errors add for sums and differences.",
              "In a product or quotient, keep as many significant figures as the least precise value.",
            ], "Power multiplies the error: % error in r³ = 3 × % error in r."),
            t("Vernier & screw gauge", ["vernier", "screw gauge", "least count", "instrument"], [
              "Vernier least count = 1 MSD − 1 VSD.",
              "Screw gauge least count = pitch ÷ number of circular scale divisions.",
              "Zero error is subtracted (positive) or added (negative) to the reading.",
            ]),
          ],
        },
        {
          chapter: "Kinematics",
          classLevel: "11th",
          idea: "Describing motion in 1D and 2D — without asking why it moves.",
          topics: [
            t("Motion in a straight line", ["straight line", "equation of motion", "velocity", "acceleration", "one dimension"], [
              "v = u + at, s = ut + ½at², v² = u² + 2as (constant acceleration only).",
              "Slope of x–t graph = velocity; slope of v–t graph = acceleration; area under v–t = displacement.",
              "Distance in the nth second: sₙ = u + a(2n − 1)/2.",
            ]),
            t("Vectors & relative velocity", ["vector", "relative velocity", "resolution", "river"], [
              "A·B = AB cos θ (scalar); |A × B| = AB sin θ (vector, perpendicular to both).",
              "Relative velocity of A w.r.t. B: v_AB = v_A − v_B.",
              "To cross a river in the shortest time, swim perpendicular to the current: t = d/v.",
            ]),
            t("Projectile & circular motion", ["projectile", "circular motion", "range", "centripetal"], [
              "Range R = u² sin 2θ / g (maximum at 45°); max height H = u² sin²θ / 2g; time of flight T = 2u sin θ / g.",
              "Angles θ and 90° − θ give the same range.",
              "Uniform circular motion: centripetal acceleration a = v²/r = ω²r, towards the centre.",
            ], "Same range at θ and (90° − θ)."),
          ],
        },
        {
          chapter: "Laws of Motion",
          classLevel: "11th",
          idea: "Newton's three laws, friction and circular motion forces.",
          topics: [
            t("Newton's laws & momentum", ["newton", "momentum", "impulse", "inertia", "law of motion"], [
              "F = dp/dt; impulse = F × Δt = change in momentum.",
              "Action and reaction act on different bodies, so they never cancel.",
              "Momentum is conserved when net external force is zero (gun recoil, rocket).",
            ]),
            t("Friction", ["friction", "coefficient", "angle of repose", "static", "kinetic"], [
              "Limiting static friction fs = μs N; kinetic friction fk = μk N, with μk < μs.",
              "Angle of repose: tan θ = μs.",
              "Rolling friction is much smaller than sliding friction.",
            ]),
            t("Connected bodies & circular motion", ["pulley", "lift", "banking", "atwood", "connected", "apparent weight"], [
              "Atwood machine: a = (m₁ − m₂)g/(m₁ + m₂).",
              "Lift accelerating up: apparent weight = m(g + a); free fall: weightless.",
              "Banked road (no friction): tan θ = v²/rg. Max speed on flat road: v = √(μrg).",
            ]),
          ],
        },
        {
          chapter: "Work, Energy and Power",
          classLevel: "11th",
          idea: "Work–energy theorem, conservation of energy, and collisions.",
          topics: [
            t("Work & work-energy theorem", ["work", "work-energy", "kinetic energy", "variable force"], [
              "W = F·s = Fs cos θ; work by a variable force = area under F–x graph.",
              "Work–energy theorem: net work = change in kinetic energy.",
              "KE and momentum: KE = p²/2m.",
            ]),
            t("Potential energy & power", ["potential energy", "spring", "power", "conservative"], [
              "Spring PE = ½kx²; gravitational PE near Earth = mgh.",
              "Work by conservative forces is path-independent; zero round a closed path.",
              "Power P = dW/dt = F·v. 1 hp = 746 W.",
            ]),
            t("Collisions", ["collision", "elastic", "inelastic", "coefficient of restitution"], [
              "Momentum is conserved in all collisions; KE is conserved only in elastic ones.",
              "Elastic head-on collision of equal masses: they exchange velocities.",
              "Coefficient of restitution e = 1 (elastic), 0 (perfectly inelastic — bodies stick).",
            ]),
          ],
        },
        {
          chapter: "System of Particles and Rotational Motion",
          classLevel: "11th",
          idea: "Centre of mass, torque, moment of inertia and rolling.",
          topics: [
            t("Centre of mass", ["centre of mass", "center of mass"], [
              "x_cm = Σmᵢxᵢ / Σmᵢ; internal forces don't change the CM's motion.",
              "If net external force is zero, the CM moves with constant velocity (or stays at rest).",
            ]),
            t("Torque & angular momentum", ["torque", "angular momentum", "conservation of angular", "equilibrium"], [
              "τ = r × F; τ = dL/dt; L = Iω.",
              "No external torque → L conserved (ice-skater pulls arms in, spins faster).",
              "Rotational KE = ½Iω².",
            ]),
            t("Moment of inertia", ["moment of inertia", "radius of gyration", "parallel axis", "perpendicular axis"], [
              "Ring MR², disc ½MR², solid sphere ⅖MR², hollow sphere ⅔MR², rod about centre ML²/12.",
              "Parallel axis: I = I_cm + Md². Perpendicular axis (plane bodies): I_z = I_x + I_y.",
              "Radius of gyration k: I = Mk².",
            ]),
            t("Rolling motion", ["rolling", "incline", "rolling without slipping"], [
              "Rolling without slipping: v = ωR; total KE = ½mv²(1 + k²/R²).",
              "Down an incline, a = g sin θ / (1 + k²/R²) — solid sphere reaches first, ring last.",
            ], "Race down a slope: solid sphere > disc > hollow sphere > ring."),
          ],
        },
        {
          chapter: "Gravitation",
          classLevel: "11th",
          idea: "Newton's law of gravitation, g, orbits and escape speed.",
          topics: [
            t("Law & Kepler", ["kepler", "law of gravitation", "gravitational constant"], [
              "F = Gm₁m₂/r²; G = 6.67 × 10⁻¹¹ N m² kg⁻².",
              "Kepler's 3rd law: T² ∝ r³. 2nd law (equal areas) comes from conservation of angular momentum.",
            ]),
            t("Variation of g", ["acceleration due to gravity", "variation of g", "height", "depth"], [
              "g = GM/R². At height h (h ≪ R): g' = g(1 − 2h/R). At depth d: g' = g(1 − d/R).",
              "g is zero at Earth's centre and maximum at the surface.",
              "g is less at the equator than at the poles (rotation and shape).",
            ]),
            t("Orbits & escape speed", ["escape", "orbital velocity", "satellite", "geostationary", "potential"], [
              "Escape speed vₑ = √(2GM/R) = √(2gR) ≈ 11.2 km/s for Earth; doesn't depend on the body's mass.",
              "Orbital speed near the surface v₀ = √(gR) ≈ 7.9 km/s; vₑ = √2 v₀.",
              "Geostationary orbit: period 24 h, height ≈ 36,000 km, above the equator.",
            ]),
          ],
        },
      ],
    },
    {
      id: "matter",
      title: "Properties of Matter & Heat",
      emoji: "🌡️",
      idea: "Elasticity, fluids, heat, thermodynamics and kinetic theory.",
      chapters: [
        {
          chapter: "Mechanical Properties of Solids",
          classLevel: "11th",
          idea: "Stress, strain and how materials stretch.",
          topics: [
            t("Stress, strain & moduli", ["stress", "strain", "young", "modulus", "hooke", "elastic"], [
              "Hooke's law: stress ∝ strain within the elastic limit.",
              "Young's modulus Y = (F/A)/(ΔL/L); bulk modulus B = −ΔP/(ΔV/V); shear modulus G.",
              "Steel is more elastic than rubber (larger Y).",
            ]),
            t("Elastic energy & Poisson", ["elastic potential", "poisson", "stress-strain curve"], [
              "Energy stored per unit volume = ½ × stress × strain.",
              "Poisson's ratio = lateral strain ÷ longitudinal strain (no unit).",
            ]),
          ],
        },
        {
          chapter: "Mechanical Properties of Fluids",
          classLevel: "11th",
          idea: "Pressure, flow, viscosity and surface tension.",
          topics: [
            t("Pressure & Pascal", ["pressure", "pascal", "hydraulic", "buoyan"], [
              "P = P₀ + ρgh; pressure at a depth doesn't depend on the vessel's shape.",
              "Pascal's law powers the hydraulic lift: F₁/A₁ = F₂/A₂.",
            ]),
            t("Bernoulli & viscosity", ["bernoulli", "continuity", "viscosity", "stokes", "terminal velocity", "reynold"], [
              "Continuity: A₁v₁ = A₂v₂. Bernoulli: P + ½ρv² + ρgh = constant.",
              "Stokes' law: F = 6πηrv. Terminal velocity ∝ r².",
              "Reynolds number above ~2000 → turbulent flow.",
            ]),
            t("Surface tension", ["surface tension", "capillar", "angle of contact", "excess pressure"], [
              "Capillary rise h = 2T cos θ / (rρg); mercury shows depression (θ > 90°).",
              "Excess pressure: drop 2T/r, soap bubble 4T/r (two surfaces).",
              "Surface tension falls as temperature rises.",
            ]),
          ],
        },
        {
          chapter: "Thermal Properties of Matter",
          classLevel: "11th",
          idea: "Expansion, calorimetry and heat transfer.",
          topics: [
            t("Expansion & calorimetry", ["expansion", "calorimetry", "specific heat", "latent heat"], [
              "α : β : γ = 1 : 2 : 3 for linear, area and volume expansion.",
              "Q = mcΔT; during a phase change Q = mL (temperature stays constant).",
              "Water has an anomalous expansion between 0 °C and 4 °C (densest at 4 °C).",
            ]),
            t("Heat transfer", ["conduction", "convection", "radiation", "stefan", "wien", "newton's law of cooling"], [
              "Conduction rate: KAΔT/L.",
              "Stefan–Boltzmann: E = σT⁴. Wien's law: λ_max × T = constant (b ≈ 2.9 × 10⁻³ m K).",
              "Newton's law of cooling: rate ∝ temperature difference (for small differences).",
            ], "Hotter body → shorter peak wavelength (Wien)."),
          ],
        },
        {
          chapter: "Thermodynamics",
          classLevel: "11th",
          idea: "Heat, work and the laws that limit engines.",
          topics: [
            t("First law & processes", ["first law", "isothermal", "adiabatic", "isobaric", "isochoric", "internal energy"], [
              "ΔQ = ΔU + ΔW. Isothermal: ΔU = 0; adiabatic: ΔQ = 0, PVᵞ = constant.",
              "Isochoric: no work done; isobaric: W = PΔV.",
              "Work = area under the P–V curve; adiabatic curve is steeper than isothermal.",
            ]),
            t("Second law & engines", ["second law", "carnot", "efficiency", "heat engine", "refrigerator"], [
              "Carnot efficiency η = 1 − T₂/T₁ (kelvin); no engine beats Carnot between the same temperatures.",
              "Refrigerator COP β = T₂/(T₁ − T₂).",
            ]),
          ],
        },
        {
          chapter: "Kinetic Theory",
          classLevel: "11th",
          idea: "Gas behaviour explained by moving molecules.",
          topics: [
            t("Pressure & speeds", ["kinetic theory", "rms", "pressure of gas", "mean free path"], [
              "P = ⅓ρv²_rms; v_rms = √(3RT/M).",
              "v_rms > v_avg > v_mp; v_rms ∝ √T and ∝ 1/√M.",
              "Average KE per molecule = (3/2)kT — depends only on temperature.",
            ]),
            t("Degrees of freedom", ["degrees of freedom", "equipartition", "specific heat of gas", "gamma"], [
              "Equipartition: ½kT per degree of freedom.",
              "Monatomic f = 3, γ = 5/3; diatomic f = 5, γ = 7/5.",
              "Cp − Cv = R (Mayer's relation).",
            ]),
          ],
        },
      ],
    },
    {
      id: "waves",
      title: "Oscillations and Waves",
      emoji: "〰️",
      idea: "Simple harmonic motion, sound and standing waves.",
      chapters: [
        {
          chapter: "Oscillations",
          classLevel: "11th",
          idea: "Simple harmonic motion — springs and pendulums.",
          topics: [
            t("SHM basics", ["shm", "simple harmonic", "phase", "amplitude"], [
              "a = −ω²x; x = A sin(ωt + φ).",
              "Speed is maximum at the mean position (Aω); acceleration is maximum at the extremes (Aω²).",
              "Total energy = ½mω²A², constant.",
            ]),
            t("Spring & pendulum", ["spring", "pendulum", "time period"], [
              "Spring: T = 2π√(m/k). Springs in series: 1/k = 1/k₁ + 1/k₂; parallel: k = k₁ + k₂.",
              "Simple pendulum: T = 2π√(L/g) — independent of mass and (small) amplitude.",
              "A pendulum in a lift accelerating up has g_eff = g + a, so T decreases.",
            ]),
          ],
        },
        {
          chapter: "Waves",
          classLevel: "11th",
          idea: "Wave speed, standing waves, beats and the Doppler effect.",
          topics: [
            t("Wave speed", ["wave speed", "transverse", "longitudinal", "speed of sound", "string"], [
              "String: v = √(T/μ). Sound in a gas: v = √(γP/ρ) (Laplace correction).",
              "Sound speed ∝ √T; doesn't change with pressure at constant temperature.",
            ]),
            t("Standing waves", ["standing wave", "harmonic", "organ pipe", "string", "resonance"], [
              "String fixed at both ends and open pipe: all harmonics, f = nv/2L.",
              "Closed pipe: only odd harmonics, f = nv/4L (n = 1, 3, 5…).",
              "Distance between consecutive nodes = λ/2.",
            ], "Closed pipe = odd only."),
            t("Beats & Doppler", ["beat", "doppler"], [
              "Beat frequency = |f₁ − f₂|.",
              "Doppler: f' = f (v ± v₀)/(v ∓ vₛ) — approaching raises pitch.",
            ]),
          ],
        },
      ],
    },
    {
      id: "electricity",
      title: "Electrostatics & Current",
      emoji: "⚡",
      idea: "Charges at rest, capacitors, and charges on the move.",
      chapters: [
        {
          chapter: "Electric Charges and Fields",
          classLevel: "12th",
          idea: "Coulomb's law, electric field and Gauss's law.",
          topics: [
            t("Coulomb's law & field", ["coulomb", "electric field", "charge", "quantisation"], [
              "F = kq₁q₂/r², k = 9 × 10⁹ N m² C⁻². Charge is quantised: q = ne.",
              "Field of a point charge E = kq/r²; field lines never cross.",
            ]),
            t("Dipole", ["dipole", "torque on dipole"], [
              "Dipole moment p = q × 2a, from − to +.",
              "Axial field = 2kp/r³; equatorial field = kp/r³ (opposite to p).",
              "Torque in a uniform field τ = pE sin θ; net force is zero.",
            ]),
            t("Gauss's law", ["gauss", "flux", "infinite sheet", "line charge", "shell"], [
              "Flux through a closed surface = q_enclosed/ε₀.",
              "Infinite line: E = λ/2πε₀r. Infinite sheet: E = σ/2ε₀ (independent of distance).",
              "Charged shell: E = 0 inside; outside it acts like a point charge.",
            ]),
          ],
        },
        {
          chapter: "Electrostatic Potential and Capacitance",
          classLevel: "12th",
          idea: "Potential, potential energy and capacitors.",
          topics: [
            t("Potential", ["potential", "equipotential", "potential energy"], [
              "V = kq/r; E = −dV/dr.",
              "Equipotential surfaces are perpendicular to field lines; no work is done moving along one.",
              "Potential energy of two charges U = kq₁q₂/r.",
            ]),
            t("Capacitors", ["capacit", "dielectric", "parallel plate"], [
              "Parallel plate: C = ε₀A/d; with a dielectric C = Kε₀A/d.",
              "Series: 1/C = Σ1/Cᵢ; parallel: C = ΣCᵢ.",
              "Energy stored U = ½CV² = Q²/2C.",
            ]),
          ],
        },
        {
          chapter: "Current Electricity",
          classLevel: "12th",
          idea: "Ohm's law, circuits, Kirchhoff and measuring instruments.",
          topics: [
            t("Ohm's law & resistivity", ["ohm", "resistivity", "drift", "resistance", "temperature coefficient"], [
              "I = neAv_d; R = ρL/A.",
              "Stretching a wire n times its length makes R = n²R.",
              "Metals: resistance rises with temperature; semiconductors: it falls.",
            ], "Stretch ×n → R × n²."),
            t("Cells & Kirchhoff", ["kirchhoff", "emf", "internal resistance", "cell", "combination"], [
              "Terminal voltage V = E − Ir (discharging).",
              "Junction rule (charge conservation), loop rule (energy conservation).",
              "Max power to the load when R = r.",
            ]),
            t("Bridges & instruments", ["wheatstone", "meter bridge", "potentiometer", "galvanometer", "ammeter", "voltmeter"], [
              "Balanced Wheatstone bridge: P/Q = R/S, no current in the galvanometer.",
              "Galvanometer → ammeter with a small parallel shunt; → voltmeter with a large series resistance.",
              "Potentiometer compares EMFs without drawing current (ideal).",
            ]),
          ],
        },
      ],
    },
    {
      id: "magnetism",
      title: "Magnetism, EMI & AC",
      emoji: "🧲",
      idea: "Magnetic effects of current, induction, AC and EM waves.",
      chapters: [
        {
          chapter: "Moving Charges and Magnetism",
          classLevel: "12th",
          idea: "Forces on moving charges and fields made by currents.",
          topics: [
            t("Force on charges", ["lorentz", "cyclotron", "force on charge", "radius of path"], [
              "F = q(v × B); a magnetic force does no work.",
              "Radius r = mv/qB; period T = 2πm/qB (independent of speed).",
              "Cyclotron frequency f = qB/2πm.",
            ]),
            t("Fields from currents", ["biot", "ampere", "solenoid", "circular loop", "straight wire"], [
              "Long straight wire: B = μ₀I/2πr. Centre of a loop: B = μ₀I/2R.",
              "Long solenoid: B = μ₀nI inside, nearly zero outside.",
            ]),
            t("Force between wires & coils", ["parallel wire", "torque on coil", "galvanometer", "magnetic moment"], [
              "Parallel currents in the same direction attract.",
              "Torque on a coil τ = NIAB sin θ; magnetic moment m = NIA.",
            ]),
          ],
        },
        {
          chapter: "Magnetism and Matter",
          classLevel: "12th",
          idea: "Bar magnets, Earth's magnetism and magnetic materials.",
          topics: [
            t("Magnetic materials", ["diamagnetic", "paramagnetic", "ferromagnetic", "susceptibility", "curie", "hysteresis"], [
              "Diamagnetic: χ small negative (Bi, Cu, water, superconductors). Paramagnetic: χ small positive (Al, O₂).",
              "Ferromagnets become paramagnetic above the Curie temperature.",
              "Soft iron (narrow hysteresis loop) suits electromagnets; steel suits permanent magnets.",
            ]),
            t("Earth's magnetism", ["earth's magnetism", "dip", "declination", "bar magnet"], [
              "Three elements: declination, dip (inclination), horizontal component.",
              "Dip is 90° at the magnetic poles, 0° at the magnetic equator.",
            ]),
          ],
        },
        {
          chapter: "Electromagnetic Induction",
          classLevel: "12th",
          idea: "Changing flux makes EMF — Faraday and Lenz.",
          topics: [
            t("Faraday & Lenz", ["faraday", "lenz", "flux", "induced emf", "motional"], [
              "EMF = −dΦ/dt; Lenz's law (the minus sign) follows from energy conservation.",
              "Motional EMF = Blv.",
              "Rotating coil: e = NBAω sin ωt.",
            ]),
            t("Inductance & eddy currents", ["inductance", "self induction", "mutual", "eddy"], [
              "Self-inductance of a solenoid L = μ₀n²Al; energy stored ½LI².",
              "Eddy currents: used in induction furnaces, braking; reduced by laminated cores.",
            ]),
          ],
        },
        {
          chapter: "Alternating Current",
          classLevel: "12th",
          idea: "RMS values, LCR circuits, resonance and transformers.",
          topics: [
            t("RMS & reactance", ["rms", "reactance", "impedance", "phasor"], [
              "I_rms = I₀/√2. X_L = ωL; X_C = 1/ωC.",
              "Pure L: current lags voltage by 90°; pure C: current leads by 90°.",
              "Z = √(R² + (X_L − X_C)²).",
            ]),
            t("Resonance & power", ["resonance", "power factor", "quality factor", "lc oscillation", "wattless"], [
              "Resonance at ω = 1/√(LC); Z = R, current is maximum.",
              "Average power = V_rms I_rms cos φ; pure L or C → wattless current.",
              "Quality factor Q = ω₀L/R (sharper peak).",
            ]),
            t("Transformer", ["transformer", "step up", "step down"], [
              "Vₛ/Vₚ = Nₛ/Nₚ = Iₚ/Iₛ (ideal).",
              "Works only on AC; losses from eddy currents, hysteresis, copper resistance, flux leakage.",
            ]),
          ],
        },
        {
          chapter: "Electromagnetic Waves",
          classLevel: "12th",
          idea: "Displacement current and the EM spectrum.",
          topics: [
            t("EM waves", ["electromagnetic wave", "displacement current", "maxwell"], [
              "Displacement current I_d = ε₀ dΦ_E/dt (Maxwell).",
              "E and B are perpendicular to each other and to the direction of travel; E₀ = cB₀.",
              "c = 1/√(μ₀ε₀).",
            ]),
            t("EM spectrum", ["spectrum", "x-ray", "gamma", "microwave", "infrared", "ultraviolet", "radio"], [
              "Increasing frequency: radio < microwave < infrared < visible < UV < X-ray < gamma.",
              "Infrared = heat waves; UV is absorbed by the ozone layer; microwaves used in radar and ovens.",
            ], "Raging Martians Invaded Venus Using X-ray Guns."),
          ],
        },
      ],
    },
    {
      id: "optics",
      title: "Optics",
      emoji: "🔦",
      idea: "Light as rays (mirrors, lenses) and as waves (interference, diffraction).",
      chapters: [
        {
          chapter: "Ray Optics and Optical Instruments",
          classLevel: "12th",
          idea: "Reflection, refraction, lenses, prisms and instruments.",
          topics: [
            t("Mirrors & refraction", ["mirror", "refraction", "snell", "total internal", "critical angle", "apparent depth"], [
              "Mirror: 1/v + 1/u = 1/f, f = R/2.",
              "Snell's law n₁ sin i = n₂ sin r; critical angle sin C = 1/n.",
              "Apparent depth = real depth ÷ n.",
            ]),
            t("Lenses", ["lens", "lensmaker", "power", "combination of lens"], [
              "1/v − 1/u = 1/f; lensmaker: 1/f = (n − 1)(1/R₁ − 1/R₂).",
              "Power P = 1/f (metres) in dioptres; lenses in contact: P = P₁ + P₂.",
              "A lens in a liquid of the same n acts like a plane sheet.",
            ]),
            t("Prism & instruments", ["prism", "dispersion", "minimum deviation", "microscope", "telescope"], [
              "Prism: n = sin((A + D_m)/2) / sin(A/2).",
              "Telescope magnification = f_o/f_e (length f_o + f_e in normal adjustment).",
              "Compound microscope: short f for both lenses; telescope: large f_o, small f_e.",
            ]),
          ],
        },
        {
          chapter: "Wave Optics",
          classLevel: "12th",
          idea: "Interference, diffraction and polarisation.",
          topics: [
            t("Young's double slit", ["young", "interference", "fringe", "double slit", "coherent"], [
              "Fringe width β = λD/d.",
              "In a medium, β becomes β/n.",
              "Needs coherent sources (constant phase difference).",
            ]),
            t("Diffraction & polarisation", ["diffraction", "polari", "brewster", "malus", "single slit"], [
              "Single slit: central maximum is twice as wide as others; minima at a sin θ = nλ.",
              "Malus' law I = I₀ cos²θ. Brewster's law tan iₚ = n (reflected and refracted rays at 90°).",
              "Only transverse waves can be polarised.",
            ]),
          ],
        },
      ],
    },
    {
      id: "modern",
      title: "Modern Physics & Electronics",
      emoji: "⚛️",
      idea: "Photons, atoms, nuclei and semiconductors — high-scoring and formula-light.",
      chapters: [
        {
          chapter: "Dual Nature of Radiation and Matter",
          classLevel: "12th",
          idea: "Light behaves as particles; particles behave as waves.",
          topics: [
            t("Photoelectric effect", ["photoelectric", "work function", "stopping potential", "threshold", "einstein"], [
              "hν = φ₀ + K_max; eV₀ = K_max.",
              "Below the threshold frequency, no emission however bright the light.",
              "Intensity increases the current, not the maximum KE.",
            ], "Frequency sets the energy; intensity sets the number."),
            t("de Broglie waves", ["de broglie", "matter wave", "davisson"], [
              "λ = h/p = h/√(2mK).",
              "Electron through V volts: λ ≈ 1.227/√V nm.",
              "Davisson–Germer experiment confirmed electron waves.",
            ]),
          ],
        },
        {
          chapter: "Atoms",
          classLevel: "12th",
          idea: "Rutherford's nucleus and Bohr's energy levels.",
          topics: [
            t("Rutherford & Bohr", ["rutherford", "bohr", "orbit", "alpha scattering"], [
              "Alpha scattering showed a tiny, dense, positive nucleus.",
              "Bohr: mvr = nh/2π; rₙ ∝ n², Eₙ = −13.6/n² eV for hydrogen.",
            ]),
            t("Spectral series", ["spectral", "lyman", "balmer", "paschen", "hydrogen spectrum"], [
              "Lyman (to n = 1) — UV; Balmer (to n = 2) — visible; Paschen (to n = 3) — IR.",
              "1/λ = R(1/n₁² − 1/n₂²).",
            ]),
          ],
        },
        {
          chapter: "Nuclei",
          classLevel: "12th",
          idea: "Nuclear size, binding energy, decay, fission and fusion.",
          topics: [
            t("Nuclear size & binding energy", ["binding energy", "mass defect", "nuclear radius", "nuclear force"], [
              "R = R₀A^(1/3), so nuclear density is the same for all nuclei.",
              "Binding energy per nucleon peaks near iron (A ≈ 56).",
              "Nuclear force is short-range and charge-independent.",
            ]),
            t("Radioactivity", ["radioactiv", "half life", "decay", "alpha", "beta", "gamma"], [
              "N = N₀e^(−λt); T½ = 0.693/λ; mean life τ = 1/λ.",
              "After n half-lives, N = N₀/2ⁿ.",
              "α decay: A − 4, Z − 2; β⁻ decay: Z + 1.",
            ]),
            t("Fission & fusion", ["fission", "fusion", "reactor", "chain reaction"], [
              "Fission of U-235 releases ~200 MeV; reactors use moderators (heavy water, graphite) and control rods (cadmium, boron).",
              "Fusion powers the Sun; needs very high temperature.",
            ]),
          ],
        },
        {
          chapter: "Semiconductor Electronics",
          classLevel: "12th",
          idea: "Diodes, rectifiers, Zener diodes and logic gates.",
          topics: [
            t("Semiconductors", ["semiconductor", "intrinsic", "extrinsic", "n-type", "p-type", "doping", "band"], [
              "n-type: doped with pentavalent atoms (P, As) — electrons majority.",
              "p-type: trivalent (B, Al, In) — holes majority.",
              "Band gap: conductor ~0, semiconductor < 3 eV, insulator > 3 eV.",
            ]),
            t("p-n junction & diodes", ["p-n junction", "diode", "rectifier", "zener", "led", "photodiode", "solar"], [
              "Forward bias reduces the depletion layer; reverse bias widens it.",
              "Full-wave rectifier output frequency = 2 × input frequency.",
              "Zener diode in reverse breakdown regulates voltage; LEDs work forward-biased, photodiodes reverse-biased.",
            ]),
            t("Logic gates", ["logic gate", "gate", "nand", "nor", "boolean"], [
              "NAND and NOR are universal gates.",
              "NAND: output 0 only when all inputs are 1. NOR: output 1 only when all inputs are 0.",
              "XOR: output 1 when inputs differ.",
            ]),
          ],
        },
      ],
    },
  ],
};
