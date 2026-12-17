const models = require("../models");

async function addApprovalPermission(req, res) {
    try {
        const { companyId, users, documents, topLevelDocuments, level1Users, topLevelUsers } = req.body;

        const upsertUserPermission = async (userIdValue, fieldsToUpdate) => {
            const approval = await models.DocumentApproval.findOne({
                where: {
                    companyId: Number(companyId),
                    userId: Number(userIdValue)
                }
            });
            if (approval) {
                await approval.update(fieldsToUpdate);
            } else {
                await models.DocumentApproval.create({
                    companyId: Number(companyId),
                    userId: Number(userIdValue),
                    documents: fieldsToUpdate.documents || [],
                    topLevelDocuments: fieldsToUpdate.topLevelDocuments || []
                });
            }
        };

        if (Array.isArray(level1Users) || Array.isArray(topLevelUsers)) {
            if (Array.isArray(level1Users)) {
                for (const uid of level1Users) {
                    await upsertUserPermission(uid, { documents: documents || [] });
                }
            }
            if (Array.isArray(topLevelUsers)) {
                for (const uid of topLevelUsers) {
                    await upsertUserPermission(uid, { topLevelDocuments: topLevelDocuments || [] });
                }
            }
        } else if (Array.isArray(users)) {
            for (const element of users) {
                const updatePayload = {};
                if (documents !== undefined) updatePayload.documents = documents;
                if (topLevelDocuments !== undefined) updatePayload.topLevelDocuments = topLevelDocuments;
                await upsertUserPermission(element, updatePayload);
            }
        }

        res.status(200).json({
            message: 'Document Approval Permission Updated.'
        });
    } catch (error) {
        console.error("Error submitting demo request:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

async function getApprovalPermission(req, res) {
    try {
        const { companyId, userId } = req.body;
        const approvals = await models.DocumentApproval.findAll({
            where: {
                companyId: Number(companyId),
                ...(userId ? { userId } : {}),
            },
            raw: true
        });
        res.status(200).json({
            data: approvals
        });
    } catch (error) {
        console.error("Error submitting demo request:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

async function deleteApprovalPermission(req, res) {
    try {
        const { id } = req.body;
        await models.DocumentApproval.destroy({
            where: {
                id
            },
        });
        res.status(200).json({
            message: 'Permisiion Deleted.'
        });
    } catch (error) {
        console.error("Error submitting demo request:", error);
        return res.status(500).json({ message: "Server error" });
    }
}

module.exports = {
    addApprovalPermission,
    getApprovalPermission,
    deleteApprovalPermission
};
