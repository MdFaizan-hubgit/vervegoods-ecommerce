const Address = require('../models/Address');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });

  res.json({
    success: true,
    addresses,
  });
});

const createAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, street, apartment, city, state, postalCode, country, isDefault } =
    req.body;

  if (!fullName || !phone || !street || !city || !state || !postalCode) {
    throw new AppError('Please fill in all required address fields.', 400);
  }

  const existingCount = await Address.countDocuments({ userId: req.user._id });
  const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({
    userId: req.user._id,
    label: label?.trim() || 'Home',
    fullName: fullName.trim(),
    phone: phone.trim(),
    street: street.trim(),
    apartment: apartment?.trim() || '',
    city: city.trim(),
    state: state.trim(),
    postalCode: postalCode.trim(),
    country: country?.trim() || 'India',
    isDefault: shouldBeDefault,
  });

  res.status(201).json({
    success: true,
    message: 'Address saved successfully.',
    address,
  });
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findById(req.params.id);
  if (!address) {
    throw new AppError('Address not found.', 404);
  }
  if (!address.userId.equals(req.user._id)) {
    throw new AppError('You are not authorized to modify this address.', 403);
  }

  const updatable = [
    'label',
    'fullName',
    'phone',
    'street',
    'apartment',
    'city',
    'state',
    'postalCode',
    'country',
    'isDefault',
  ];

  updatable.forEach((field) => {
    if (req.body[field] !== undefined) {
      address[field] =
        typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    }
  });

  if (req.body.isDefault === true) {
    await Address.updateMany(
      { userId: req.user._id, _id: { $ne: address._id } },
      { isDefault: false }
    );
  }

  await address.save();

  res.json({
    success: true,
    message: 'Address updated successfully.',
    address,
  });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findById(req.params.id);
  if (!address) {
    throw new AppError('Address not found.', 404);
  }
  if (!address.userId.equals(req.user._id)) {
    throw new AppError('You are not authorized to delete this address.', 403);
  }

  const wasDefault = address.isDefault;
  await address.deleteOne();

  if (wasDefault) {
    const fallback = await Address.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    if (fallback) {
      fallback.isDefault = true;
      await fallback.save();
    }
  }

  res.json({
    success: true,
    message: 'Address removed.',
  });
});

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
