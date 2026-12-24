// server/utils/itemQuery.js
// One place that builds the Mongo query for every public listing request,
// so filters + search behave the same for every category (including "club").
import { categoryMatchValues, escapeRegex } from '../constants/categories.js';

const ALL_WORDS = ['all', 'all districts', 'all cities', 'සියල්ල', 'සියලුම දිස්ත්‍රික්ක', 'සියලු දිස්ත්‍රික්ක', 'அனைத்தும்'];
const isAll = (v) => !v || ALL_WORDS.includes(String(v).trim().toLowerCase());

export const SEARCH_FIELDS = [
  'name', 'title', 'location', 'district', 'subCategory', 'address', 'description', 'aboutUs',
  'cuisineType', 'hotelType', 'hotelTier', 'currentlyScreening'
];

export const buildItemQuery = (params = {}, { adminView = false } = {}) => {
  const {
    category, isApproved, district, city, subCategory, subCategoryPrefix,
    hotelType, hotelTier, functionType, movieType, search, q, wedding
  } = params;

  const query = {};
  const and = [];

  if (category && category !== 'All') {
    const values = categoryMatchValues(category);
    if (values.length) query.category = { $in: values };
  }

  // Public requests ONLY ever see approved listings. Admin tools use /api/admin/items.
  if (adminView && isApproved === 'all') {
    // admin dashboards see everything
  } else if (adminView && isApproved === 'false') {
    query.isApproved = false;
  } else {
    query.isApproved = true;
  }

  if (!isAll(district)) query.district = district;
  if (!isAll(city)) query.location = city;

  if (!isAll(subCategory)) {
    query.subCategory = { $regex: new RegExp(`^${escapeRegex(subCategory)}$`, 'i') };
  }
  if (subCategoryPrefix) {
    query.subCategory = { $regex: new RegExp(`^${escapeRegex(subCategoryPrefix)}`, 'i') };
  }

  if (hotelType || hotelTier) {
    const sub = [];
    if (hotelType && hotelTier) {
      sub.push({ hotelType: new RegExp(`^${escapeRegex(hotelType)}$`, 'i'), hotelTier: new RegExp(`^${escapeRegex(hotelTier)}$`, 'i') });
      sub.push({ subCategory: new RegExp(`^${escapeRegex(hotelType)}\\s${escapeRegex(hotelTier)}$`, 'i') });
    } else if (hotelType) {
      sub.push({ hotelType: new RegExp(`^${escapeRegex(hotelType)}$`, 'i') });
      sub.push({ subCategory: new RegExp(`^${escapeRegex(hotelType)}\\s`, 'i') });
    } else {
      sub.push({ hotelTier: new RegExp(`^${escapeRegex(hotelTier)}$`, 'i') });
      sub.push({ subCategory: new RegExp(`^(Indoor|Outdoor)\\s${escapeRegex(hotelTier)}$`, 'i') });
    }
    and.push({ $or: sub });
  }

  // Old records have no functionType / movieType: they count as the default value.
  if (functionType) {
    and.push(functionType === 'venue_booking'
      ? { $or: [{ functionType: 'venue_booking' }, { functionType: { $exists: false } }, { functionType: '' }] }
      : { functionType });
  }
  if (movieType) {
    and.push(movieType === 'public'
      ? { $or: [{ movieType: 'public' }, { movieType: { $exists: false } }, { movieType: '' }] }
      : { movieType });
  }

  // hotels that can host weddings
  if (String(wedding) === 'true') {
    and.push({ $or: [{ 'details.weddingHosting': true }, { 'details.weddingHosting': 'true' }, { weddingHosting: true }] });
  }

  const text = String(search || q || '').trim();
  if (text) {
    const rx = new RegExp(escapeRegex(text), 'i');
    and.push({ $or: SEARCH_FIELDS.map((f) => ({ [f]: rx })) });
  }

  if (and.length) query.$and = and;
  return { query, text };
};
