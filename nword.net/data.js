// Shop data for nword.net. Plain arrays, edited by hand; app.js draws the page from them.

// Data for the "Noise Library"
const noises = [
  { 
    id: 1, 
    name: "The Rhythmic Clunk", 
    sound: "Kah-chunk. Kah-chunk. Kah-chunk. Kah-chunk.", 
    // A real recording plays in place of the spoken sound. cutAt (seconds) skips
    // the silence at the end of the file so the mechanic comes in on time.
    audio: "sounds/kerrchunk.wav",
    cutAt: 2.5,
    diagnosis: "CV Axle Failure", 
    fix: "Replace the half-shaft.", 
    severity: "High",
    mechanic: "Sounds like a skeleton falling down a metal staircase. That will be six hundred dollars."
  },
  { 
    id: 2, 
    name: "The Tea Kettle", 
    sound: "Reeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee", 
    diagnosis: "Loose Accessory Belt", 
    fix: "Tighten tensioner or replace belt.", 
    severity: "Low",
    mechanic: "Is there a bird trapped in your radiator? No? Just poor maintenance? Okay."
  },
  { 
    id: 3, 
    name: "The Grinding Halt", 
    sound: "Grrrrrrrrrr. Krr-krr-krr-krr. Scrape.", 
    diagnosis: "Brake Pads Gone", 
    fix: "New pads and rotors immediately.", 
    severity: "Critical",
    mechanic: "That is the sound of your insurance premium going up. Your rotors are toast."
  },
  { 
    id: 4, 
    name: "The Ticking Timebomb", 
    sound: "Tick tick tick tick tick tick tick tick.", 
    diagnosis: "Lifter Tick or Rod Knock", 
    fix: "Check oil first, pray second.", 
    severity: "Variable",
    mechanic: "Ah yes, the Engine Grenade countdown timer. I wouldn't buy green bananas if I were you."
  }
];

const restorationGuides = [
  { id: 1, title: "The Rust Assessment", icon: "🦀", severity: "Critical", description: "The Screwdriver Test: Poke the frame. If it goes through, you don't have a car, you have a trellis.", steps: ["Locate frame rails.", "Poke aggressively with screwdriver.", "If dust falls, worry. If chunks fall, cry.", "Buy a MIG welder."] },
  { id: 2, title: "Rubber Rehabilitation", icon: "🍩", severity: "Moderate", description: "If it's rubber and older than 10 years, it is now bakelite plastic. It will shatter if you look at it wrong.", steps: ["Squeeze radiator hoses (listen for crunch).", "Check tires for dry rot dates (pre-2000?).", "Burn out old suspension bushings with a torch."] },
  { id: 3, title: "Radiator Roulette", icon: "🌡️", severity: "High", description: "Coolant should be green or orange, not the color of a chocolate milkshake. Flush it or lose the head gasket.", steps: ["Drain forbidden soup.", "Flush with garden hose until clear.", "Replace thermostat (it's stuck, trust me).", "Pray for no leaks."] },
  { id: 4, title: "Rewiring Gremlins", icon: "⚡", severity: "Extreme", description: "6-volt systems are for tractors. The 'Prince of Darkness' (Lucas Electrics) waits for no man.", steps: ["Check grounds (clean them).", "Replace brittle insulation.", "Install fuses where none existed.", "Keep fire extinguisher handy."] },
  { id: 5, title: "Rotor & Drum Rescue", icon: "🛑", severity: "High", description: "Stopping is optional, until it isn't. Drum brakes are just fancy dust collectors that hate you.", steps: ["Bleed nipples (carefully, they will snap).", "Unseize calipers with big hammer.", "Adjust drum shoes with a spoon.", "Test e-brake on a hill (safe distance)."] },
  { id: 6, title: "Rattle Can Refinish", icon: "🎨", severity: "Low", description: "Paint is expensive. Krylon is $5. Do the math. It's a 20-footer paint job.", steps: ["Sand with 80 grit (don't overthink it).", "Tape off windows (optional).", "Spray 3 coats.", "Accept the orange peel texture."] },
  { id: 7, title: "Roof Liner Rebellion", icon: "⛺", severity: "Annoying", description: "The fabric is sagging? Congratulations, your car is now a tent. The foam has turned to orange dust.", steps: ["Buy spray adhesive (wear a mask).", "Realize glue doesn't work on dust.", "Use thumbtacks in a geometric pattern.", "Tell dates it's 'tufted leather'."] },
  { id: 8, title: "Rear Main Seal", icon: "💧", severity: "Variable", description: "It's not leaking, it's marking its territory. This is an 'Active Chassis Lubrication System'.", steps: ["Add Lucas Oil Stabilizer (honey).", "Buy a large piece of cardboard for driveway.", "Park over dirt when visiting in-laws.", "Top off oil every Tuesday."] },
  { id: 9, title: "Rodent Eviction", icon: "🐭", severity: "Biohazard", description: "A mouse has built a condo in your blower motor. The vents smell like ammonia and regret.", steps: ["Remove glovebox.", "Extract nest (wear gloves).", "Sanitize vents with bleach.", "Install mesh screen so they don't return."] },
  { id: 10, title: "Regulator Rage", icon: "🪟", severity: "Moderate", description: "Power window stuck down? It's about to rain. The motor sounds like a dying cat.", steps: ["Remove door card (break 50% of clips).", "Pull glass up manually.", "Wedge a 2x4 block under the glass.", "Disconnect switch. Fix 'later'."] },
  { id: 11, title: "Rocker Panel Rot", icon: "🕳️", severity: "Structural", description: "Where metal used to be, there is now only air and dreams. Do not jack the car up here.", steps: ["Poke hole.", "Fill with 'Great Stuff' expanding foam.", "Sand foam flush.", "Paint black. Sell at night."] },
  { id: 12, title: "Relay Roulette", icon: "🎲", severity: "Confusing", description: "Click... Click... Silence. Is it the starter? The battery? Or a $4 plastic cube?", steps: ["Locate fuse box.", "Swap horn relay with fuel pump relay.", "Hit fuse box with fist (percussive maintenance).", "Bypass with paperclip (emergency only)."] }
];

const homeGuides = [
  { id: 1, title: "Necessary Adhesives", icon: "🩹", desc: "The Engineer's Trinity: Duct Tape, WD-40, and Zip Ties. If these can't fix it, the house is totaled.", type: "Structural" },
  { id: 2, title: "Non-Code Plumbing", icon: "🚰", desc: "PVC is for quitters. A garden hose and a hose clamp is a permanent repair. Leaks are just 'active humidification'.", type: "Fluid Dynamics" },
  { id: 3, title: "Neighbor Nuisance", icon: "🚧", desc: "Strategic placement of blue tarps to lower local property values and assert dominance over the HOA.", type: "Security" },
  { id: 4, title: "Natural Climate Control", icon: "❄️", desc: "Box fans in windows secured with plywood. If that fails, sleep on the porch. It's the 'Redneck Swamp Cooler'.", type: "HVAC" },
  { id: 5, title: "Negligent Wiring", icon: "🔌", desc: "Extension cords constitute permanent infrastructure. Grounding prongs were removed for weight reduction.", type: "Electrical" },
  { id: 6, title: "Native Landscaping", icon: "🚜", desc: "If it's green, it's grass. If you mow around the transmission in the front yard long enough, it becomes a planter.", type: "Exterior" }
];

const recipes = [
  { 
    id: 1, icon: "🍖", title: "Smoked Turkey Necks", hook: "The original thread-locker.", parts: "Necks, Greens, Vinegar.", assembly: "Boil 2hrs (degrease). Add greens. Simmer until structural failure.",
    ingredients: ["3 lbs Turkey Necks (OEM)", "2 bunches Collard Greens (stripped)", "1 cup Apple Cider Vinegar", "2 tbsp Red Pepper Flakes", "Salt & Black Pepper (to spec)"],
    instructions: ["Thoroughly clean turkey necks to remove factory debris.", "Submerge in 5-gallon pot with vinegar and spices.", "Boil for 2 hours to break down internal toughness.", "Introduce stripped greens to the mixture.", "Simmer until structural integrity of meat reaches 0%."]
  },
  { 
    id: 2, icon: "🥘", title: "Nana's 'No-Slip' Mac", hook: "High-viscosity cheese binder.", parts: "Elbows, Cheddar, Milk.", assembly: "Layer like welding beads. Bake at 375°F until crust hardens.",
    ingredients: ["1 box Elbow Macaroni", "1 block Sharp Cheddar (shredded by hand)", "1 block Gruyere", "1 can Evaporated Milk (the binder)", "2 Eggs (tempered)"],
    instructions: ["Boil pasta to al dente (do not over-torque).", "Mix eggs and milk to create slurry.", "Layer pasta and cheese in cast iron skillet like welding beads.", "Pour slurry over top to fill gaps.", "Bake at 375°F until top crust is hardened and golden."]
  },
  { 
    id: 3, icon: "🥣", title: "Red Beans & Rice", hook: "Monday maintenance protocol.", parts: "Camellia beans, Trinity, Sausage.", assembly: "Soak beans. Sauté Trinity. Idle on low for 6hrs. Mash against pot wall.",
    ingredients: ["1 lb Camellia Red Beans", "1 lb Andouille Sausage", "The Holy Trinity (1 Onion, 1 Bell Pepper, 2 Celery Stalks)", "Garlic (lots)", "Bay Leaves"],
    instructions: ["Soak beans overnight in cool water.", "Sauté the Trinity in sausage grease until translucent.", "Combine all parts in heavy pot.", "Simmer on low idle for 6+ hours.", "Mash 20% of beans against pot wall to thicken coolant."]
  },
  { 
    id: 4, icon: "🍞", title: "Cast Iron Cornbread", hook: "Edible head gaskets.", parts: "Cornmeal, Buttermilk, Lard.", assembly: "Preheat skillet to 450°F. Pour batter into hot grease. Listen for the sizzle.",
    ingredients: ["2 cups Cornmeal (White or Yellow)", "1.5 cups Buttermilk", "1 Egg", "1/4 cup Lard or Bacon Grease", "1 tsp Baking Soda"],
    instructions: ["Place cast iron skillet in oven and heat to 450°F.", "Mix dry and wet components in a bucket.", "Remove hot skillet and drop in lard.", "Pour batter into hot grease (listen for the sizzle).", "Bake 20 mins until structural integrity is firm."]
  },
  { 
    id: 5, icon: "🍗", title: "Hydraulic Fried Chicken", hook: "Deep fried bird units.", parts: "Chicken, Flour, Peanut Oil.", assembly: "Dredge in seasoned flour. Submerge in 350°F oil until golden armor forms.",
    ingredients: ["Whole Chicken (parted out)", "2 cups Flour", "1 tbsp Paprika", "1 tbsp Garlic Powder", "Peanut Oil (for the tank)"],
    instructions: ["Soak bird units in buttermilk brine for 4 hours.", "Dredge in seasoned flour mixture.", "Heat oil to 350°F.", "Submerge parts. Do not overcrowd the tank.", "Fry until golden armor forms and internal temp hits 165°F."]
  },
  { 
    id: 6, icon: "🍑", title: "Insulation Foam (Peach)", hook: "Cobbler for the soul.", parts: "Peaches, Sugar, Crust.", assembly: "Stew fruit. Top with batter. Bake until bubbling like a radiator.",
    ingredients: ["2 cans Peaches (in syrup)", "1 cup Self-Rising Flour", "1 cup Sugar", "1 cup Milk", "1 stick Butter"],
    instructions: ["Melt butter in 9x13 pan.", "Mix flour, sugar, and milk to form batter.", "Pour batter over butter (do not stir).", "Dump peaches in center (do not stir).", "Bake at 375°F. Batter will rise through fruit like expanding foam."]
  },
  { id: 7, icon: "🥩", title: "Spare Parts (Ribs)", hook: "Low and slow intake manifold.", parts: "Pork Ribs, Dry Rub, Smoke.", assembly: "Remove membrane. Rub. Smoke at 225°F for 6 hours (3-2-1 method).", ingredients: ["Pork Spare Ribs", "Dry Rub (Brown Sugar, Paprika, Salt)", "Apple Juice (spray)"], instructions: ["Remove silverskin membrane from back of ribs.", "Apply rub aggressively.", "Smoke at 225°F for 3 hours.", "Wrap in foil with juice (2 hours).", "Unwrap and glaze (1 hour)."] },
  { id: 8, icon: "🍤", title: "Gravel & Grubs", hook: "Shrimp and Grits.", parts: "Stone-ground Grits, Shrimp, Bacon.", assembly: "Boil grits thick. Sauté shrimp in bacon grease. Pour over concrete mix.", ingredients: ["1 cup Stone-ground Grits", "1 lb Shrimp", "4 slices Bacon", "Cheese", "Green Onions"], instructions: ["Cook grits slowly with water and milk.", "Fry bacon, reserve grease.", "Sauté shrimp in bacon grease with cajun spice.", "Fold cheese into grits.", "Mount shrimp assembly onto grit base."] },
  { id: 9, icon: "🥔", title: "Cold Weld Compound", hook: "Potato Salad (Mustard based).", parts: "Potatoes, Eggs, Mustard, Relish.", assembly: "Boil tubers. Mash chunky. Mix binder. Chill to set the weld.", ingredients: ["5 lbs Russet Potatoes", "6 Hard Boiled Eggs", "Yellow Mustard", "Sweet Relish", "Mayo"], instructions: ["Boil potatoes until fork-tender.", "Cube potatoes and chopped eggs.", "Mix binder fluids (mustard, mayo, relish).", "Fold together gently.", "Refrigerate 4 hours to set the weld."] },
  { id: 10, icon: "🍠", title: "Orange Loctite Pie", hook: "Sweet Potato Pie.", parts: "Sweet Potatoes, Nutmeg, Crust.", assembly: "Roast potatoes. Blend smooth. Bake until center jiggle is within spec.", ingredients: ["3 Large Sweet Potatoes", "2 Eggs", "1 cup Sugar", "1/2 cup Butter", "Nutmeg & Cinnamon"], instructions: ["Roast potatoes in skins until soft.", "Extract pulp.", "Blend with sugar, butter, eggs, spices.", "Pour into pie shell.", "Bake until center is set but jiggles slightly."] },
  { id: 11, icon: "🐟", title: "Submersible Units", hook: "Fried Catfish.", parts: "Catfish fillets, Cornmeal, Lemon.", assembly: "Coat in meal. Drop in hot grease. Remove when floating (positive buoyancy).", ingredients: ["Catfish Fillets", "Cornmeal", "Cajun Seasoning", "Buttermilk"], instructions: ["Soak fillets in buttermilk.", "Toss in seasoned cornmeal.", "Deep fry at 365°F.", "Remove when fish achieves positive buoyancy (floats)."] },
  { id: 12, icon: "🐖", title: "Internal Piping", hook: "Chitterlings (Chitlins).", parts: "Pork intestines, Onions, Vinegar.", assembly: "Clean 10x (Crucial). Boil with onions for 4+ hours until tender.", ingredients: ["10 lbs Pork Chitterlings", "3 Onions", "Red Pepper Flakes", "Vinegar"], instructions: ["Clean thoroughly. Then clean again. Then again.", "Boil in water with onions and vinegar.", "Simmer 4-6 hours.", "Serve with hot sauce."] },
  { id: 13, icon: "🐂", title: "Rear Diff Joints", hook: "Oxtails.", parts: "Oxtails, Gravy, Butter Beans.", assembly: "Brown meat. Braise in gravy for 4 hours until meat falls off the bone.", ingredients: ["3 lbs Oxtails", "Beef Broth", "Tomato Paste", "Butter Beans"], instructions: ["Sear oxtails in dutch oven.", "Remove meat, sauté veggies.", "Return meat, add broth.", "Braise in oven at 300°F for 4 hours."] },
  { id: 14, icon: "🦴", title: "Cervical Hardware", hook: "Neck Bones.", parts: "Pork neck bones, Potatoes.", assembly: "Boil heavily salted water. Add bones. Reduce liquid to sludge.", ingredients: ["Pork Neck Bones", "Potatoes", "Onion", "Salt"], instructions: ["Boil bones in salted water for 1 hour.", "Add potatoes and onions.", "Continue boiling until water reduces to a thick gravy.", "Check that meat separates from bone."] },
  { id: 15, icon: "🥬", title: "Bio-Diesel Greens", hook: "Collards with Ham Hocks.", parts: "Greens, Ham Hocks, Pot Liquor.", assembly: "Remove stems (stripping). Roll leaves. Slice. Boil with hock.", ingredients: ["Collard Greens", "Smoked Ham Hocks", "Sugar", "Hot Sauce"], instructions: ["Strip leaves from stems.", "Wash leaves to remove grit.", "Boil hocks for 1 hour.", "Add greens and simmer until dark green and tender."] },
  { id: 16, icon: "🍳", title: "Armor Plated Beef", hook: "Chicken Fried Steak.", parts: "Cube Steak, Flour, White Gravy.", assembly: "Pound steak flat. Double dredge. Fry. Cover in white grease.", ingredients: ["Cube Steak", "Flour", "Egg Wash", "Milk (for gravy)"], instructions: ["Tenderize steak with hammer.", "Dip in flour, then egg, then flour.", "Pan fry in shallow oil.", "Use drippings and flour/milk to create white gravy."] },
  { id: 17, icon: "🧱", title: "Compressed Meat Brick", hook: "Meatloaf.", parts: "Ground Chuck, Peppers, Ketchup glaze.", assembly: "Mix by hand. Form brick. Bake. Apply glaze layer at final hour.", ingredients: ["Ground Beef", "Breadcrumbs", "Egg", "Bell Pepper/Onion", "Ketchup/Brown Sugar Glaze"], instructions: ["Mix meat and binders by hand.", "Form into structural brick on baking sheet.", "Bake at 350°F.", "Apply glaze in final 15 mins to seal surface."] },
  { id: 18, icon: "🏗️", title: "Spackle", hook: "Mashed Potatoes.", parts: "Russets, Butter, Milk.", assembly: "Boil. Drain. Whip with heavy machinery. Create gravy reservoir.", ingredients: ["Russet Potatoes", "Butter (1 stick)", "Heavy Cream", "Salt/Pepper"], instructions: ["Peel and boil potatoes.", "Drain water.", "Mash with butter and cream until spackle consistency.", "Create depression in center for gravy storage."] },
  { id: 19, icon: "🔧", title: "Silencers", hook: "Hush Puppies.", parts: "Cornmeal, Onion, Fryer Oil.", assembly: "Mix stiff batter. Drop spoonfuls into hot oil. Silence the hunger.", ingredients: ["Cornmeal", "Flour", "Diced Onion", "Egg", "Buttermilk"], instructions: ["Mix ingredients to stiff batter.", "Drop tablespoon-sized balls into hot oil.", "Fry until golden brown.", "Serve immediately to silence complaining passengers."] },
  { id: 20, icon: "🍌", title: "Yellow Grease", hook: "Banana Pudding.", parts: "Wafers, Bananas, Pudding.", assembly: "Layer wafers and fruit. Pour custard. Chill to solidify.", ingredients: ["Vanilla Wafers", "Bananas", "Vanilla Pudding", "Whipped Cream"], instructions: ["Line dish with wafers.", "Add layer of sliced bananas.", "Cover with pudding.", "Repeat layers.", "Top with whipped cream and crushed wafer dust."] },
  { id: 21, icon: "🥚", title: "Sulfur Caps", hook: "Deviled Eggs.", parts: "Eggs, Mayo, Paprika.", assembly: "Boil hard. Extract yolks. Mix with mayo. Pipe back into chassis.", ingredients: ["Eggs", "Mayo", "Mustard", "Paprika"], instructions: ["Hard boil eggs.", "Slice in half lengthwise.", "Remove yolks to mixing bowl.", "Mash with mayo/mustard.", "Refill egg chassis with mixture."] },
  { id: 22, icon: "🥘", title: "The Sludge Pump", hook: "Gumbo.", parts: "Roux (Dark), Okra, Seafood.", assembly: "Make Roux (chocolate color). Add trinity. Stock. Simmer forever.", ingredients: ["Oil & Flour (Equal parts)", "Okra", "Andouille", "Shrimp/Chicken", "Stock"], instructions: ["Cook oil and flour to dark chocolate color (Roux).", "Add chopped veg.", "Add stock and meat.", "Simmer 3+ hours.", "Add seafood in last 10 mins."] },
  { id: 23, icon: "🍚", title: "Shop Floor Sweepings", hook: "Jambalaya.", parts: "Rice, Chicken, Sausage.", assembly: "Brown meat. Add veg. Add rice/stock. Cover. Do not peek.", ingredients: ["Rice", "Chicken Thighs", "Sausage", "Stock", "Cajun Spices"], instructions: ["Brown meats in pot.", "Add veg and rice.", "Add liquid.", "Cover tightly.", "Simmer on low until rice absorbs fluid. Do not open lid."] },
  { id: 24, icon: "🥖", title: "Flour Pucks", hook: "Buttermilk Biscuits.", parts: "Flour, Cold Butter, Buttermilk.", assembly: "Cut butter in. Fold layers (lamination). Bake hot (450°F).", ingredients: ["Self-Rising Flour", "Cold Butter", "Buttermilk"], instructions: ["Cut cold butter into flour.", "Stir in buttermilk.", "Fold dough over itself 5 times (lamination).", "Cut rounds.", "Bake at 450°F."] },
  { id: 25, icon: "🍬", title: "Sugar Gaskets", hook: "Beignets.", parts: "Yeast Dough, Powdered Sugar.", assembly: "Fry dough squares. Bury in white powder. Do not inhale while eating.", ingredients: ["Yeast", "Flour", "Sugar", "Evaporated Milk", "Powdered Sugar (topping)"], instructions: ["Make yeast dough and let rise.", "Roll out and cut into squares.", "Fry in hot oil until puffed.", "Cover completely in powdered sugar."] },
  { id: 26, icon: "🐊", title: "Swamp Coolant", hook: "Crawfish Etouffee.", parts: "Crawfish tails, Blonde Roux, Butter.", assembly: "Smother veg in butter. Add tails. Serve over rice.", ingredients: ["Crawfish Tails", "Butter", "Flour", "Onion/Celery/Bell Pepper"], instructions: ["Make a blonde roux with butter/flour.", "Sauté veggies until soft.", "Add stock and thicken.", "Add crawfish tails and heat through.", "Serve over rice."] },
  { id: 27, icon: "🟢", title: "Green Bearings", hook: "Fried Okra.", parts: "Okra pods, Cornmeal.", assembly: "Slice rounds. Toss in meal. Fry until they rattle.", ingredients: ["Fresh Okra", "Cornmeal", "Salt/Pepper", "Oil"], instructions: ["Slice okra into rounds.", "Dredge in seasoned cornmeal.", "Fry in hot oil until crisp.", "Drain on paper towels."] },
  { id: 28, icon: "🥜", title: "Nut Lock Pie", hook: "Pecan Pie.", parts: "Pecans, Corn Syrup, Eggs.", assembly: "Arrange nuts. Pour sugar sludge. Bake until set.", ingredients: ["Pecans", "Dark Corn Syrup", "Sugar", "Eggs", "Pie Crust"], instructions: ["Mix syrup, sugar, eggs.", "Stir in pecans.", "Pour into unbaked crust.", "Bake at 350°F for 60 mins."] },
  { id: 29, icon: "🥞", title: "Thermal Paste Patties", hook: "Hot Water Cornbread.", parts: "Cornmeal, Boiling Water.", assembly: "Scald meal. Form patties by hand (careful). Fry in skillet.", ingredients: ["Cornmeal", "Boiling Water", "Salt", "Sugar (optional)"], instructions: ["Pour boiling water over cornmeal.", "Mix to a thick paste.", "Form into patties with wet hands.", "Fry in shallow oil until crisp."] },
  { id: 30, icon: "🐖", title: "Submerged Pistons", hook: "Smothered Pork Chops.", parts: "Chops, Onion Gravy.", assembly: "Fry chops hard. Remove. Make gravy. Return chops. Simmer.", ingredients: ["Pork Chops", "Onions", "Flour", "Stock"], instructions: ["Pan fry seasoned chops.", "Remove chops.", "Make gravy in same pan with flour/drippings.", "Return chops to gravy.", "Simmer covered 30 mins."] },
  { id: 31, icon: "🌑", title: "Lucky Washers", hook: "Black Eyed Peas.", parts: "Peas, Pork jowl.", assembly: "Soak. Simmer with pork. Eat on Jan 1st for fiscal alignment.", ingredients: ["Dried Black Eyed Peas", "Hog Jowl or Bacon", "Onion", "Water"], instructions: ["Soak peas.", "Sauté meat.", "Add peas and water.", "Simmer until tender.", "Adjust salt at end."] },
  { id: 32, icon: "🥫", title: "Parts Washer Fluid", hook: "Brunswick Stew.", parts: "Pork, Corn, Lima Beans.", assembly: "Shred meat. Add veg and tomato base. Stir with 2x4.", ingredients: ["Pulled Pork/Chicken", "Corn", "Lima Beans", "BBQ Sauce", "Canned Tomatoes"], instructions: ["Combine all cooked meats and veggies in pot.", "Add BBQ sauce and tomatoes.", "Simmer until thick.", "Serve with cornbread."] },
  { id: 33, icon: "🐟", title: "Pink Pucks", hook: "Salmon Croquettes.", parts: "Canned Salmon, Cracker crumbs.", assembly: "Pick bones. Form patties. Pan fry in shallow oil.", ingredients: ["Canned Salmon", "Saltines (crushed)", "Egg", "Onion"], instructions: ["Drain salmon and remove spine bones.", "Mix with egg, onion, crumbs.", "Form patties.", "Fry in oil until brown."] },
  { id: 34, icon: "🍞", title: "Recycled Foam", hook: "Bread Pudding.", parts: "Stale Bread, Custard, Whiskey Sauce.", assembly: "Soak bread in custard. Bake. Drown in whiskey glaze.", ingredients: ["Stale French Bread", "Milk/Cream", "Eggs", "Sugar", "Bourbon"], instructions: ["Cube bread.", "Soak in egg/milk mixture.", "Bake until set.", "Boil sugar/butter/bourbon for sauce.", "Pour sauce over warm pudding."] },
  { id: 35, icon: "🍚", title: "Sediment Rice", hook: "Dirty Rice.", parts: "Rice, Chicken Livers, Gizzards.", assembly: "Mince organs fine (gravel). Brown. Mix with rice.", ingredients: ["White Rice", "Chicken Livers/Gizzards", "Ground Beef", "Onion/Pepper"], instructions: ["Finely mince organs.", "Brown meats with veggies.", "Stir in rice and stock.", "Cook until fluffy."] },
  { id: 36, icon: "🌾", title: "New Year's Inventory", hook: "Hoppin' John.", parts: "Peas, Rice, Bacon.", assembly: "Cook peas. Cook rice. Mix together. Adjust salt tolerance.", ingredients: ["Black Eyed Peas", "Rice", "Bacon/Ham", "Onion"], instructions: ["Cook peas with meat.", "Cook rice separately.", "Fold rice into peas.", "Serve hot."] },
  { id: 37, icon: "🦅", title: "Grid System & Bird", hook: "Chicken & Waffles.", parts: "Fried Chicken, Malted Waffle.", assembly: "Install waffle base. Mount chicken. Lubricate with syrup.", ingredients: ["Fried Chicken", "Waffle Batter", "Maple Syrup", "Hot Sauce"], instructions: ["Fry chicken.", "Cook waffle.", "Place chicken on waffle.", "Drizzle with syrup/hot sauce mix."] },
  { id: 38, icon: "🍅", title: "Unripe Rotors", hook: "Fried Green Tomatoes.", parts: "Green Tomatoes, Cornmeal.", assembly: "Slice thick. Dip buttermilk. Bread. Fry crisp.", ingredients: ["Green Tomatoes", "Flour/Cornmeal mix", "Buttermilk", "Egg"], instructions: ["Slice tomatoes 1/4 inch thick.", "Dip in egg/buttermilk.", "Coat in breading.", "Fry until golden."] },
  { id: 39, icon: "🥓", title: "Shredded Insulation", hook: "Pulled Pork.", parts: "Pork Shoulder (Butt).", assembly: "Smoke to 205°F internal. Shred by hand. Sauce lightly.", ingredients: ["Boston Butt", "Rub", "Hickory Wood"], instructions: ["Rub pork.", "Smoke at 225°F for 10-12 hours.", "Pull when bone slides out clean.", "Shred."] },
  { id: 40, icon: "🥔", title: "Shredded Matting", hook: "Hashbrown Casserole.", parts: "Frozen Hashbrowns, Cheese, Soup.", assembly: "Mix frozen potatoes with dairy slurry. Bake until bubbly.", ingredients: ["Frozen Hashbrowns", "Sour Cream", "Cream of Chicken Soup", "Cheddar Cheese"], instructions: ["Mix all ingredients in bowl.", "Spread in casserole dish.", "Top with cornflakes (optional).", "Bake at 350°F for 45 mins."] },
  { id: 41, icon: "🐔", title: "Soggy Bogging", hook: "Chicken Bog.", parts: "Whole Chicken, Rice, Sausage.", assembly: "Boil chicken. Remove bones. Add rice to broth. Cook until boggy.", ingredients: ["Whole Chicken", "Smoked Sausage", "Rice", "Onion"], instructions: ["Boil chicken until tender.", "Remove meat, keep broth.", "Add sausage and rice to broth.", "Return chicken.", "Cook until rice is wet and heavy."] },
  { id: 42, icon: "🐸", title: "Jumper Cables", hook: "Frog Legs.", parts: "Legs, Garlic Butter.", assembly: "Dredge lightly. Pan fry in butter. Watch for twitching.", ingredients: ["Frog Legs", "Flour", "Butter", "Garlic/Lemon"], instructions: ["Soak legs in milk.", "Dust with flour.", "Sauté in garlic butter.", "Finish with lemon juice."] },
  { id: 43, icon: "👶", title: "Plastic Baby Hiding Spot", hook: "King Cake.", parts: "Brioche, Cinnamon, Icing.", assembly: "Braid dough. Bake. Ice with purple/green/gold. Insert plastic baby.", ingredients: ["Brioche Dough", "Cinnamon/Sugar filling", "Icing", "Colored Sugar"], instructions: ["Roll dough with filling.", "Form ring.", "Bake.", "Ice and sprinkle colors.", "Hide plastic baby inside."] },
  { id: 44, icon: "🦐", title: "Red Loctite Shrimp", hook: "Shrimp Creole.", parts: "Shrimp, Tomato Sauce, Trinity.", assembly: "Simmer spicy tomato base. Add shrimp last 5 mins to prevent rubber.", ingredients: ["Shrimp", "Tomato Sauce", "Trinity", "Cayenne"], instructions: ["Sauté veg.", "Add tomato sauce and simmer 30 mins.", "Add shrimp.", "Cook 5 mins only."] },
  { id: 45, icon: "🦀", title: "Mudbug Extraction", hook: "Crawfish Boil.", parts: "Crawfish, Corn, Potatoes, Spice.", assembly: "Boil water (nuclear hot). Drop bag. Soak 20 mins. Dump on table.", ingredients: ["Live Crawfish", "Boil Spice", "Lemons", "Corn/Potatoes"], instructions: ["Boil seasoned water.", "Add potatoes/corn.", "Add crawfish.", "Boil 5 mins.", "Cut heat and soak 20 mins."] },
  { id: 46, icon: "🧊", title: "Liquid Sugar Coolant", hook: "Sweet Tea.", parts: "Luzianne Bags, Sugar (lots).", assembly: "Steep hot. Add 2 cups sugar while hot. Dilute. Chill.", ingredients: ["Water", "Black Tea Bags", "Sugar (2 cups per gallon)"], instructions: ["Boil water.", "Steep tea 15 mins.", "Dissolve sugar while hot.", "Dilute with cold water."] },
  { id: 47, icon: "🔩", title: "Mixed Nuts & Bolts", hook: "Succotash.", parts: "Corn, Lima Beans, Cream.", assembly: "Sauté corn and beans in bacon fat. Finish with cream.", ingredients: ["Corn", "Lima Beans", "Bacon", "Cream", "Red Pepper"], instructions: ["Fry bacon.", "Sauté corn and beans in grease.", "Add splash of cream.", "Season."] },
  { id: 48, icon: "🥒", title: "Acid Dipped Chips", hook: "Fried Pickles.", parts: "Dill Chips, Batter.", assembly: "Dry pickles. Dip in batter. Fry fast. Serve with Ranch.", ingredients: ["Dill Pickle Slices", "Flour/Cornmeal", "Cajun Spice", "Ranch"], instructions: ["Pat pickles dry.", "Dredge in batter.", "Fry quickly at 375°F.", "Serve hot."] },
  { id: 49, icon: "🥩", title: "Refurbished Beef", hook: "Salisbury Steak.", parts: "Ground Beef, Mushroom Gravy.", assembly: "Form oval patties. Pan fry. Simmer in brown gravy.", ingredients: ["Ground Beef Patties", "Onion Soup Mix", "Mushroom Gravy"], instructions: ["Form beef patties.", "Brown in skillet.", "Remove fat.", "Add gravy.", "Simmer patties in gravy 20 mins."] },
  { id: 50, icon: "🍄", title: "Fungal Filtration", hook: "Fried Mushrooms.", parts: "Whole Buttons, Batter.", assembly: "Clean dirt. Batter dip. Deep fry. Caution: Internal temp like lava.", ingredients: ["Whole Button Mushrooms", "Beer Batter", "Ranch"], instructions: ["Clean mushrooms.", "Dip in batter.", "Deep fry until brown.", "Let cool (internal steam hazard)."] },
];

const merchItems = [
  { id: 1, name: "I'm Here For The Nipples", type: "Tee", price: "$24.99", desc: "Show your love for pipe fittings.", icon: "👕" },
  { id: 2, name: "Rated R Restoration", type: "Trucker Hat", price: "$19.99", desc: "Rust never sleeps, neither do we.", icon: "🧢" },
  { id: 3, name: "The 'Torch' Hot Sauce", type: "Condiment", price: "$14.99", desc: "Liquid fire. Apply heat until the bolt loosens.", icon: "🌶️" },
  { id: 4, name: "Nut Buster Penetrant", type: "Tee", price: "$24.99", desc: "For the stubborn ones. 100% Torque application.", icon: "👕" },
  { id: 5, name: "It's Not Stripped", type: "Sticker Pack", price: "$9.99", desc: "It's a custom security feature.", icon: "🏷️" },
  { id: 6, name: "Grease & Regret", type: "Shop Rag", price: "$12.99", desc: "Absorbs 10x its weight in tears.", icon: "🧻" }
];

// The registry: every N-word the shop keeps on file.
// syl: headword with syllable dots, pron: respelling, pos: part of speech,
// def: definition, eg: the word used in a sentence.
const registry = [
  { syl: "nuts", pron: "NUTS", pos: "noun, plural", def: "Threaded fasteners. Each one rolls under the car the second you set it down.", eg: "I had the nuts in my hand. Now the car has them." },
  { syl: "nip·ple", pron: "NIP-ul", pos: "noun", def: "A short pipe fitting threaded at both ends. Grow up.", eg: "Hand me the half-inch nipple and wipe that look off your face." },
  { syl: "nee·dle-nose", pron: "NEE-dl-nohz", pos: "adjective", def: "Describes pliers built to reach the spot where your fingers just dropped something.", eg: "The needle-nose pliers are wherever you used them last, which nobody knows." },
  { syl: "neu·tral", pron: "NOO-trul", pos: "noun", def: "The gear you swear it was in.", eg: "It was in neutral, he said, from the bottom of the driveway." },
  { syl: "nail", pron: "NAYL", pos: "noun", def: "A fastener driven in with a hammer and pulled out with regret.", eg: "Found the nail. The tire found it first." },
  { syl: "ni·trous", pron: "NY-trus", pos: "noun", def: "A quick way to find the weakest part of your engine.", eg: "He added nitrous and subtracted a piston." },
  { syl: "noz·zle", pron: "NOZ-ul", pos: "noun", def: "The end of the hose, and always the part that's clogged.", eg: "Nothing wrong with the pump. It's the nozzle. It's always the nozzle." },
  { syl: "na·chos", pron: "NAH-chohz", pos: "noun, plural", def: "A structural engineering project made of chips and cheese, abandoned the moment someone pulls the load-bearing chip.", eg: "Nobody ordered the nachos, and yet here we all are, eating the nachos." },
  { syl: "nap", pron: "NAP", pos: "noun", def: "A small, voluntary coma. The only N-word a toddler fears.", eg: "I'm not asleep. I'm having a nap, which is different because I planned it." },
  { syl: "nev·er·the·less", pron: "nev-er-thuh-LESS", pos: "adverb", def: "Announces that you heard the counterargument and will be ignoring it.", eg: "You make an excellent point. Nevertheless." },
  { syl: "nou·gat", pron: "NOO-gut", pos: "noun", def: "The beige part of a candy bar. Nobody can define it and everybody eats it.", eg: "Is it nougat or is it caramel? Nobody at this table knows." },
  { syl: "nar·whal", pron: "NAR-wul", pos: "noun", def: "A whale that committed to a bit.", eg: "The narwhal was asked to tone it down and declined." },
  { syl: "noo·dle", pron: "NOO-dl", pos: "noun", def: "Pasta that isn't taking itself seriously.", eg: "One noodle left the bowl and the shirt is now over." },
  { syl: "nin·com·poop", pron: "NIN-kum-poop", pos: "noun", def: "A fool, as described by someone born before 1940.", eg: "Some nincompoop parked across two spaces. It was me." },
  { syl: "nope", pron: "NOHP", pos: "adverb", def: "The word no, wearing sweatpants.", eg: "Would you like to hear about our rewards program? Nope." },
  { syl: "nice", pron: "NYSS", pos: "adjective", def: "The lowest compliment that still counts.", eg: "How was the wedding? It was nice. How was the food? It was nice." },
  { syl: "nook", pron: "NUUK", pos: "noun", def: "A corner that got promoted.", eg: "We don't have a spare room, but we do have a nook." },
  { syl: "nug·get", pron: "NUG-it", pos: "noun", def: "A small lump of gold or of chicken. Context usually clears it up.", eg: "He panned for a nugget all summer and found a different career." },
  { syl: "nim·bus", pron: "NIM-bus", pos: "noun", def: "A cloud with paperwork.", eg: "That nimbus has been following the picnic since noon." },
  { syl: "nec·tar·ine", pron: "NEK-tuh-reen", pos: "noun", def: "A peach that shaved.", eg: "A nectarine is ripe for about nine minutes. Stay alert." },
  { syl: "non·sense", pron: "NON-sens", pos: "noun", def: "What the other person is saying.", eg: "With respect, that is nonsense, and I'm not sure about the respect." },
  { syl: "nap·kin", pron: "NAP-kin", pos: "noun", def: "A small flag of surrender laid across the lap before ribs.", eg: "One napkin won't do it. Bring the shop rags." },
  { syl: "nos·tal·gia", pron: "nah-STAL-juh", pos: "noun", def: "Missing a time you complained all the way through.", eg: "The nostalgia hit as soon as the carburetor flooded." },
  { syl: "nudge", pron: "NUJ", pos: "verb", def: "To push someone politely enough that they can't complain.", eg: "She gave the starter a nudge. Then a less polite nudge, with a hammer." },
  { syl: "nif·ty", pron: "NIF-tee", pos: "adjective", def: "Cool, as measured in 1957.", eg: "That's a nifty trick with the garage door, Norman." },
  { syl: "newt", pron: "NOOT", pos: "noun", def: "A salamander that keeps its name short.", eg: "The newt has no comment at this time." },
  { syl: "noon", pron: "NOON", pos: "noun", def: "The earliest hour at which lunch is defensible.", eg: "It's noon somewhere, said the man holding a sandwich at 10:40." },
  { syl: "nut·meg", pron: "NUT-meg", pos: "noun", def: "A spice used once a year, by the pinch, from a jar older than the children.", eg: "Add a pinch of nutmeg, then return the jar to 2009." },
  { syl: "neigh·bor", pron: "NAY-ber", pos: "noun", def: "A stranger with strong opinions about your lawn.", eg: "Our neighbor has noticed the new tarp and will be in touch." },
  { syl: "nine", pron: "NYN", pos: "number", def: "Seven's alleged victim.", eg: "Nine was last seen near seven." },
  { syl: "no·ta·ry", pron: "NOH-tuh-ree", pos: "noun", def: "A person with a stamp and the nerve to use it.", eg: "Nothing is real until the notary nods." },
  { syl: "no", pron: "NOH", pos: "adverb", def: "A complete sentence.", eg: "No." },
  { syl: "nerd", pron: "NURD", pos: "noun", def: "A person who was right early.", eg: "Ask the nerd. The nerd knows the torque spec." },
  { syl: "nim·ble", pron: "NIM-bul", pos: "adjective", def: "Quick on the feet. Said mostly of goats and startups.", eg: "For a man carrying nine grocery bags, he was nimble." },
  { syl: "nov·el·ty", pron: "NOV-ul-tee", pos: "noun", def: "The reason you own a singing fish.", eg: "The novelty wore off around the third chorus." },
  { syl: "nu·ance", pron: "NOO-ahns", pos: "noun", def: "What people ask for when they're losing.", eg: "There's some nuance here, said the man with the weaker case." },
  { syl: "num·ber", pron: "NUM-ber", pos: "noun", def: "Looks like it should mean more numb. Refuses to discuss it.", eg: "Pick a number between one and nine. Not that one." },
  { syl: "neck·tie", pron: "NEK-ty", pos: "noun", def: "A decorative leash, self-applied. Keep it away from the lathe.", eg: "He loosened his necktie to signal that the fun could begin." },
  { syl: "nee·dle", pron: "NEE-dl", pos: "noun", def: "Famous mainly for being hard to find in hay.", eg: "Found the needle. Wasn't looking. Was barefoot." },
  { syl: "nest", pron: "NEST", pos: "noun", def: "A house built entirely with the mouth. See also: your blower motor.", eg: "The nest took three weeks and has no bathroom." },
  { syl: "north", pron: "NORTH", pos: "noun", def: "Up, on paper.", eg: "Head north until it gets noticeably colder, then ask someone." },
  { syl: "now", pron: "NOW", pos: "adverb", def: "Later than you were asked.", eg: "I'm leaving now, he said, locating his shoes." },
  { syl: "nog·gin", pron: "NOG-in", pos: "noun", def: "The head, in the moment before it finds the open hood.", eg: "Mind your noggin on the hood latch." }
];

// Which N-word, and when.
const fieldGuide = [
  { title: "In the shop", items: ["Nuts.", "Nope, wrong size.", "Not my torque wrench.", "Needle-nose, please.", "Never mind, found it."] },
  { title: "At dinner", items: ["Nachos", "Noodles", "Napkin, please", "Nutmeg (once a year)", "No, you pick"] },
  { title: "In an argument", items: ["Nevertheless", "Nonetheless", "Notwithstanding", "No offense, but", "Nuh-uh"] },
  { title: "To a toddler", items: ["No.", "No.", "Nap.", "Not in your mouth.", "Nice try."] }
];

// Words the shop won't say out loud.
const forbiddenWords = ["Seized", "Stripped", "Cross-Threaded", "Transmission", "Head Gasket", "Electrical Gremlin", "Dealership"];

// N-words the registry keeps but would like retired.
const retiredWords = [
  { word: "networking", why: "Talking to strangers near cheese, for money." },
  { word: "nonrefundable", why: "Discovered only after it matters." },
  { word: "no-reply", why: "An email address that has made up its mind." },
  { word: "notification", why: "Your phone clearing its throat." },
  { word: "nonfat", why: "A promise made by yogurt." },
  { word: "needs improvement", why: "Two words, but they travel as one." },
  { word: "not covered under warranty", why: "Four words. The shop goes quiet for all of them." }
];

const questions = [
  { q: "Is this the site I think it is?", a: "It is a repair shop and a registry for words that begin with N. If you came for nuts, you are in the right place." },
  { q: "Do you have the other one?", a: "No. We keep every N-word except that one. It was taken off the shelf, the shelf was cleaned, and nothing has been put there since. Try nectarine." },
  { q: "Can I say the N-word?", a: "Yes. Start with nougat. Say it slowly. Look around. Nobody is upset." },
  { q: "My uncle says the N-word at Thanksgiving.", a: "We hear this a lot. It's usually nevertheless, and he uses it to restart an argument everyone thought was over." },
  { q: "Which N-word is the worst?", a: "Networking. The vote was nearly unanimous. One mechanic held out for nonrefundable." },
  { q: "Rust starts with R. Why is it here?", a: "Because your frame has it and somebody needed to say something. It is the one letter we let in besides N, and it is rated R." },
  { q: "Why are some words bold?", a: "House rule. Any N-word in our body text gets the white paint pen. It takes one employee all night, every night." },
  { q: "Who sent me this link?", a: "Someone who wanted to watch your face while it loaded. They got what they came for. Now you have a nice new word." }
];
