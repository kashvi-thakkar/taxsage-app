const TaxFiling = require('../models/taxFiling.model.js');
const User = require('../models/user.model.js');
const CA = require('../models/ca.model.js');

// Save tax filing data
exports.saveTaxFiling = async (req, res) => {
    try {
        const { filingData } = req.body;
        const taxFiling = await TaxFiling.findOneAndUpdate(
            { user: req.userId },
            { $set: filingData },
            { new: true }
        );

        if (!taxFiling) {
            return res.status(404).json({ message: 'Tax filing not found' });
        }

        res.json(taxFiling);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// Get tax filing data
exports.getTaxFiling = async (req, res) => {
    try {
        const taxFiling = await TaxFiling.findOne({ user: req.userId });
        
        if (!taxFiling) {
            return res.status(404).json({ message: 'Tax filing not found' });
        }

        res.json(taxFiling);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// Invite a CA to review a filing (user action)
exports.inviteCA = async (req, res) => {
    try {
        const filingId = req.params.id;
        const { caId } = req.body; // optional - specific CA to invite

        // Validate filing ID format
        if (!filingId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid filing ID format' });
        }

        // If caId is provided, validate its format
        if (caId && !caId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid CA ID format' });
        }

        const filing = await TaxFiling.findById(filingId);
        if (!filing) return res.status(404).json({ message: 'Filing not found' });
        if (filing.user.toString() !== req.userId) return res.status(403).json({ message: 'Not authorized' });

        // Validate filing status
        if (filing.status === 'completed') {
            return res.status(400).json({ message: 'Cannot invite CA for completed filing' });
        }
        if (filing.caReview && filing.caReview.status === 'in_review') {
            return res.status(400).json({ message: 'Filing is already under review' });
        }

        if (caId) {
            const ca = await CA.findById(caId);
            if (!ca) return res.status(404).json({ message: 'CA not found' });
            filing.caReview = filing.caReview || {};
            filing.caReview.ca = ca._id;
        }

        filing.status = 'pending_review';
        await filing.save();

        // Optionally, add this user to CA clients list
        if (caId) {
            await CA.findByIdAndUpdate(caId, { $addToSet: { clients: filing.user } });
        }

        res.json(filing);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// CA fetches a filing for review
exports.getFilingForReview = async (req, res) => {
    try {
        const filingId = req.params.id;
        const caId = req.userId;

        // Validate filing ID format
        if (!filingId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid filing ID format' });
        }

        // Get filing with populated user and CA data
        const filing = await TaxFiling.findById(filingId)
            .populate('user', '-password -taxFilings')
            .populate('caReview.ca', '-password');

        if (!filing) return res.status(404).json({ message: 'Filing not found' });
        
        // Check if CA is authorized to view this filing
        if (filing.caReview && filing.caReview.ca && filing.caReview.ca._id.toString() !== caId) {
            return res.status(403).json({ message: 'Not authorized to view this filing' });
        }

        res.json(filing);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};

// CA submits review (comments/actions)
exports.submitCAReview = async (req, res) => {
    try {
        const filingId = req.params.id;
        const caId = req.userId; // CA must be authenticated
        const { comments, action } = req.body;

        // Validate filing ID format
        if (!filingId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: 'Invalid filing ID format' });
        }

        // Validate action
        if (!['approve', 'request_changes', 'save'].includes(action)) {
            return res.status(400).json({ message: 'Invalid action. Must be approve, request_changes, or save' });
        }

        // Validate comments
        if (action !== 'save' && (!comments || (Array.isArray(comments) && comments.length === 0) && (!comments.trim || !comments.trim()))) {
            return res.status(400).json({ message: 'Comments are required for review actions' });
        }

        if (Array.isArray(comments)) {
            for (const comment of comments) {
                if (!comment.section || typeof comment.comment !== 'string' || !comment.comment.trim()) {
                    return res.status(400).json({ message: 'Invalid comment format. Each comment must have section and non-empty comment text' });
                }
            }
        }

        const filing = await TaxFiling.findById(filingId);
        if (!filing) return res.status(404).json({ message: 'Filing not found' });

        // ensure CA is assigned to this filing (if assigned)
        if (filing.caReview && filing.caReview.ca && filing.caReview.ca.toString() !== caId) {
            return res.status(403).json({ message: 'Not authorized to review this filing' });
        }

        filing.caReview = filing.caReview || {};
        filing.caReview.ca = caId;
        filing.caReview.comments = filing.caReview.comments || [];
        if (Array.isArray(comments)) {
            comments.forEach(c => filing.caReview.comments.push({ section: c.section, comment: c.comment }));
        } else if (typeof comments === 'string' && comments.trim()) {
            filing.caReview.comments.push({ section: 'general', comment: comments });
        }

        filing.caReview.reviewedAt = new Date();
        if (action === 'approve') {
            filing.status = 'approved';
        } else if (action === 'request_changes') {
            filing.status = 'action_required';
        } else {
            filing.status = 'pending_review';
        }

        await filing.save();

        res.json(filing);
    } catch (error) {
        res.status(500).json({ message: `Server Error: ${error.message}` });
    }
};