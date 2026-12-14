'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const settingsTable = await queryInterface.describeTable('Settings');
    if (!settingsTable.twoStepDocumentApproval) {
      await queryInterface.addColumn('Settings', 'twoStepDocumentApproval', {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      });
    }

    const documentApprovalsTable = await queryInterface.describeTable('DocumentApprovals');
    if (!documentApprovalsTable.topLevelDocuments) {
      await queryInterface.addColumn('DocumentApprovals', 'topLevelDocuments', {
        type: Sequelize.JSON,
        allowNull: true,
      });
    }

    const documentsTable = await queryInterface.describeTable('Documents');
    if (!documentsTable.level1ApprovedBy) {
      await queryInterface.addColumn('Documents', 'level1ApprovedBy', {
        type: Sequelize.INTEGER,
        allowNull: true,
      });
    }
    if (!documentsTable.level1ApprovedAt) {
      await queryInterface.addColumn('Documents', 'level1ApprovedAt', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    const settingsTable = await queryInterface.describeTable('Settings');
    if (settingsTable.twoStepDocumentApproval) {
      await queryInterface.removeColumn('Settings', 'twoStepDocumentApproval');
    }

    const documentApprovalsTable = await queryInterface.describeTable('DocumentApprovals');
    if (documentApprovalsTable.topLevelDocuments) {
      await queryInterface.removeColumn('DocumentApprovals', 'topLevelDocuments');
    }

    const documentsTable = await queryInterface.describeTable('Documents');
    if (documentsTable.level1ApprovedBy) {
      await queryInterface.removeColumn('Documents', 'level1ApprovedBy');
    }
    if (documentsTable.level1ApprovedAt) {
      await queryInterface.removeColumn('Documents', 'level1ApprovedAt');
    }
  },
};
