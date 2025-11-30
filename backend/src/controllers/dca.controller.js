import DCA from '../models/dca.model.js';

export async function createDCAEntry(req, res) {
    try {
        const userId = req.userId;
        if(!userId) return res.status(401).json({ message: "Unauthorized" });

        let { coin, amountInvested, priceAtBuy, currency, date } = req.body;

        if(!coin || !amountInvested || !priceAtBuy || !currency){
            return res.status(400).json({ error: "Missing required fields" });
        }

        if(typeof coin !== 'string' || typeof currency !== 'string'){
            return res.status(400).json({ error: "Invalid data types for coin or currency" });
        }

        if(isNaN(amountInvested) || isNaN(priceAtBuy) || amountInvested <= 0 || priceAtBuy <= 0){
            return res.status(400).json({ error: "Amount invested and price at buy must be positive numbers" });
        }

        const quantityBought = amountInvested / priceAtBuy;

        let finalDate = (!date || date.trim() === '') ? Date.now() : new Date(date);

        const dcaEntry = await DCA.create({
            userId,
            coin,
            amountInvested,
            priceAtBuy,
            quantityBought,
            currency,
            date: finalDate
        })

        res.status(201).json({ message: "DCA entry created successfully"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function getDCAEntries(req, res) {
    try {
        const userId = req.userId;
        if(!userId) return res.status(401).json({ message: "Unauthorized" });

        const dcaEntries = await DCA.find({userId})
        res.status(200).json({ dcaEntries });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function deleteDCAEntry(req, res) {
    try {
        const userId = req.userId;
        if(!userId) return res.status(401).json({ message: "Unauthorized" });

        const id  = req.params.id;

        const dcaEntry = await DCA.findOneAndDelete({_id: id, userId});
        if(!dcaEntry) return res.status(404).json({ message: "DCA entry not found" });

        res.status(200).json({ message: "DCA entry deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function updateDCAEntry(req, res) {
    try {
        const userId = req.userId;
        if(!userId) return res.status(401).json({ message: "Unauthorized" });

        const id = req.params.id;
        let { coin, amountInvested, priceAtBuy, currency, date } = req.body;

        if(!coin || !amountInvested || !priceAtBuy || !currency){
            return res.status(400).json({ error: "Missing required fields" });
        }

        if(typeof coin !== 'string' || typeof currency !== 'string'){
            return res.status(400).json({ error: "Invalid data types for coin or currency" });
        }

        if(isNaN(amountInvested) || isNaN(priceAtBuy) || amountInvested <= 0 || priceAtBuy <= 0){
            return res.status(400).json({ error: "Amount invested and price at buy must be positive numbers" });
        }

        const quantityBought = amountInvested / priceAtBuy;

        let finalDate = (!date || date.trim() === '') ? Date.now() : new Date(date);

        const dcaEntry = await DCA.findOneAndUpdate(
            {_id: id, userId},
            {
                coin,
                amountInvested,
                priceAtBuy,
                quantityBought,
                currency,
                date: finalDate
            },
            { new: true }
        );

        if(!dcaEntry) return res.status(404).json({ message: "DCA entry not found" });

        res.status(200).json({ message: "DCA entry updated successfully"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}