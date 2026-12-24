const models = require('../models');

async function createLedgerMapping(req, res) {
    try {
        const { type, ledgerName, mappings, companyId, userId } = req.body;

        if (Array.isArray(mappings) && mappings.length > 0) {
            const rowsToCreate = mappings
                .filter((m) => m && m.type && m.ledgerName && String(m.ledgerName).trim())
                .map((m) => ({
                    type: m.type,
                    ledgerName: String(m.ledgerName).trim(),
                    companyId,
                    userId,
                    status: 1
                }));

            if (rowsToCreate.length === 0) {
                return res.status(400).json({ message: 'Please provide at least one valid ledger mapping.' });
            }

            await models.LedgerMapping.bulkCreate(rowsToCreate);
            return res.status(201).json({ message: 'Ledger Mappings created successfully.' });
        }

        await models.LedgerMapping.create({
            type,
            ledgerName,
            companyId,
            userId,
            status: 1
        });

        res.status(201).json({ message: 'Ledger Mapping created successfully.' });
    } catch (error) {
        console.error("Error creating Ledger Mapping:", error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
}

async function getAllLedgerMapping(req, res) {
    try {
        const { companyId } = req.body;
        const ledgerMappings = await models.LedgerMapping.findAll({
            where: {
                companyId
            },
            order: [['id', 'DESC']]
        });
        res.status(200).json({ data: ledgerMappings });
    } catch (error) {
        console.error("Error fetching Ledger Mappings:", error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
}

async function updateLedgerMapping(req, res) {
    try {
        const { id, type, ledgerName } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'ID is required' });
        }

        const ledgerMapping = await models.LedgerMapping.findOne({ where: { id } });
        if (!ledgerMapping) {
            return res.status(404).json({ message: 'Ledger Mapping not found' });
        }

        await ledgerMapping.update({
            type,
            ledgerName
        });

        res.status(200).json({ message: 'Ledger Mapping updated successfully.' });
    } catch (error) {
        console.error("Error updating Ledger Mapping:", error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
}

async function deleteLedgerMapping(req, res) {
    try {
        const { id } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'ID is required' });
        }

        const ledgerMapping = await models.LedgerMapping.findOne({ where: { id } });
        if (!ledgerMapping) {
            return res.status(404).json({ message: 'Ledger Mapping not found' });
        }

        await ledgerMapping.destroy();

        res.status(200).json({ message: 'Ledger Mapping deleted successfully.' });
    } catch (error) {
        console.error("Error deleting Ledger Mapping:", error);
        res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
}

module.exports = {
    createLedgerMapping,
    getAllLedgerMapping,
    updateLedgerMapping,
    deleteLedgerMapping
};
