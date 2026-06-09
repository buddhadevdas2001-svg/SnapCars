// Local JSON-file-based database fallback when MongoDB is unavailable
// This provides the same API as Mongoose models but uses local JSON files

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_DIR = path.join(__dirname, '..', '..', 'data');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const setNestedValue = (obj, path, val) => {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]]) {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = val;
};

const getNestedValue = (obj, path) => {
  const parts = path.split('.');
  let current = obj;
  for (let i = 0; i < parts.length; i++) {
    if (current == null) return undefined;
    current = current[parts[i]];
  }
  return current;
};

class LocalCollection {
  constructor(name, schema = {}) {
    this.name = name;
    this.filePath = path.join(DB_DIR, `${name}.json`);
    this.schema = schema;
    this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.filePath)) {
        this.data = JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      } else {
        this.data = [];
      }
    } catch {
      this.data = [];
    }
  }

  _save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  _generateId() {
    // Generate a 24-character hex string like MongoDB ObjectId
    return crypto.randomBytes(12).toString('hex');
  }

  _matchesQuery(doc, query) {
    for (const [key, val] of Object.entries(query)) {
      if (key === '$and') {
        return val.every(q => this._matchesQuery(doc, q));
      }
      if (key === '$or') {
        return val.some(q => this._matchesQuery(doc, q));
      }
      
      const docVal = doc[key];
      
      if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
        // Handle ObjectId/LocalObjectId
        if (val.constructor && (val.constructor.name === 'LocalObjectId' || val.constructor.name === 'ObjectId' || val.constructor.name === 'ObjectID')) {
          if (String(docVal) !== val.toString()) return false;
          continue;
        }

        // Handle operators
        if ('$regex' in val) {
          const flags = val.$options || '';
          const regex = new RegExp(val.$regex, flags);
          if (!regex.test(docVal)) return false;
          continue;
        }
        if ('$gte' in val && docVal < val.$gte) return false;
        if ('$lte' in val && docVal > val.$lte) return false;
        if ('$gt' in val && docVal <= val.$gt) return false;
        if ('$lt' in val && docVal >= val.$lt) return false;
        if ('$ne' in val && docVal === val.$ne) return false;
        if ('$in' in val && !val.$in.includes(docVal)) return false;
        if ('$nin' in val && val.$nin.includes(docVal)) return false;
        continue;
      }
      
      // Handle general ObjectId-like objects for non-operator comparisons
      if (val && typeof val === 'object' && val.constructor && (val.constructor.name === 'LocalObjectId' || val.constructor.name === 'ObjectId' || val.constructor.name === 'ObjectID')) {
        if (String(docVal) !== val.toString()) return false;
      } else if (docVal && typeof docVal === 'object' && docVal.constructor && (docVal.constructor.name === 'LocalObjectId' || docVal.constructor.name === 'ObjectId' || docVal.constructor.name === 'ObjectID')) {
        if (docVal.toString() !== String(val)) return false;
      } else {
        if (docVal !== val) return false;
      }
    }
    return true;
  }

  _wrapDoc(doc) {
    if (!doc) return doc;
    const self = this;
    const wrapped = { ...doc };
    Object.defineProperty(wrapped, 'save', {
      value: async function() {
        const idx = self.data.findIndex(d => d._id === wrapped._id);
        if (idx !== -1) {
          const cleanDoc = { ...wrapped };
          self.data[idx] = cleanDoc;
          self._save();
        } else {
          self.data.push({ ...wrapped });
          self._save();
        }
        return this;
      },
      enumerable: false,
      writable: true,
      configurable: true
    });
    return wrapped;
  }

  // Mongoose-compatible methods
  async find(query = {}) {
    this._load();
    return this.data.filter(doc => this._matchesQuery(doc, query)).map(doc => this._wrapDoc(doc));
  }

  async findOne(query = {}) {
    this._load();
    const doc = this.data.find(doc => this._matchesQuery(doc, query));
    return doc ? this._wrapDoc(doc) : null;
  }

  async findById(id) {
    this._load();
    const doc = this.data.find(doc => doc._id === id);
    return doc ? this._wrapDoc(doc) : null;
  }

  async create(docData) {
    this._load();
    const now = new Date().toISOString();
    const doc = {
      _id: this._generateId(),
      ...docData,
      createdAt: docData.createdAt || now,
      updatedAt: docData.updatedAt || now,
    };
    this.data.push(doc);
    this._save();
    return this._wrapDoc(doc);
  }

  async findByIdAndUpdate(id, update, options = {}) {
    this._load();
    const idx = this.data.findIndex(doc => doc._id === id);
    if (idx === -1) return null;
    
    const oldDoc = { ...this.data[idx] };
    const updateData = update.$set || update;
    Object.assign(this.data[idx], updateData, { updatedAt: new Date().toISOString() });
    this._save();
    
    const returnedDoc = options.new ? this.data[idx] : oldDoc;
    if (options.select) {
      const result = { ...returnedDoc };
      const excludeFields = options.select.split(' ').filter(f => f.startsWith('-')).map(f => f.slice(1));
      excludeFields.forEach(f => delete result[f]);
      return this._wrapDoc(result);
    }
    return this._wrapDoc(returnedDoc);
  }

  async findOneAndUpdate(query, update, options = {}) {
    this._load();
    const idx = this.data.findIndex(doc => this._matchesQuery(doc, query));
    if (idx === -1) return null;
    
    const oldDoc = { ...this.data[idx] };
    const updateData = update.$set || update;
    Object.assign(this.data[idx], updateData, { updatedAt: new Date().toISOString() });
    this._save();
    
    const returnedDoc = options.new ? this.data[idx] : oldDoc;
    return this._wrapDoc(returnedDoc);
  }

  async deleteOne(query) {
    this._load();
    const idx = this.data.findIndex(doc => this._matchesQuery(doc, query));
    if (idx === -1) return { deletedCount: 0 };
    this.data.splice(idx, 1);
    this._save();
    return { deletedCount: 1 };
  }

  async deleteMany(query) {
    this._load();
    const before = this.data.length;
    this.data = this.data.filter(doc => !this._matchesQuery(doc, query));
    this._save();
    return { deletedCount: before - this.data.length };
  }

  async updateMany(query, update) {
    this._load();
    let count = 0;
    const updateData = update.$set || update;
    this.data.forEach((doc, idx) => {
      if (this._matchesQuery(doc, query)) {
        Object.assign(this.data[idx], updateData, { updatedAt: new Date().toISOString() });
        count++;
      }
    });
    this._save();
    return { modifiedCount: count };
  }

  async insertMany(docs) {
    this._load();
    const now = new Date().toISOString();
    const inserted = docs.map(d => ({
      _id: this._generateId(),
      ...d,
      createdAt: d.createdAt || now,
      updatedAt: d.updatedAt || now,
    }));
    this.data.push(...inserted);
    this._save();
    return inserted.map(d => this._wrapDoc(d));
  }

  async countDocuments(query = {}) {
    this._load();
    return this.data.filter(doc => this._matchesQuery(doc, query)).length;
  }

  // Mongoose aggregation compatibility (simplified)
  async aggregate(pipeline) {
    this._load();
    let result = [...this.data];

    for (const stage of pipeline) {
      if (stage.$match) {
        result = result.filter(doc => this._matchesQuery(doc, stage.$match));
      }
      if (stage.$sort) {
        const [field, order] = Object.entries(stage.$sort)[0];
        result.sort((a, b) => {
          if (a[field] < b[field]) return order === 1 ? -1 : 1;
          if (a[field] > b[field]) return order === 1 ? 1 : -1;
          return 0;
        });
      }
      if (stage.$project) {
        result = result.map(doc => {
          const projected = {};
          
          // Determine if this is an exclusion projection (e.g., { password: 0, token: 0 })
          const keys = Object.keys(stage.$project).filter(k => k !== '_id');
          const isExclusion = keys.length > 0 && keys.every(k => stage.$project[k] === 0 || stage.$project[k] === false);
          
          if (isExclusion) {
            // Copy all keys from original document
            Object.assign(projected, doc);
            // Delete excluded keys
            for (const key of keys) {
              delete projected[key];
            }
          } else {
            // Inclusion projection
            for (const [key, val] of Object.entries(stage.$project)) {
              if (val === 1 || val === true) {
                const nestedVal = getNestedValue(doc, key);
                if (nestedVal !== undefined) {
                  setNestedValue(projected, key, nestedVal);
                }
              }
            }
          }
          
          // Handle _id exclusion explicitly
          if (stage.$project._id === 0 || stage.$project._id === false) {
            delete projected._id;
          } else if (doc._id !== undefined) {
            projected._id = doc._id;
          }
          
          return projected;
        });
      }
      if (stage.$group) {
        const groups = {};
        result.forEach(doc => {
          const key = stage.$group._id ? doc[stage.$group._id.replace('$', '')] : 'all';
          if (!groups[key]) groups[key] = { _id: key === 'all' ? null : key };
          // Handle $sum, $count etc.
          for (const [field, op] of Object.entries(stage.$group)) {
            if (field === '_id') continue;
            if (op.$sum) {
              groups[key][field] = (groups[key][field] || 0) + (typeof op.$sum === 'number' ? op.$sum : doc[op.$sum.replace('$', '')] || 0);
            }
          }
        });
        result = Object.values(groups);
      }
      if (stage.$count) {
        result = [{ [stage.$count]: result.length }];
      }
      if (stage.$lookup) {
        const { from, localField, foreignField, as: asField } = stage.$lookup;
        const foreignCollection = collections[from];
        if (foreignCollection) {
          foreignCollection._load();
          result = result.map(doc => ({
            ...doc,
            [asField]: foreignCollection.data.filter(fd => String(fd[foreignField]) === String(doc[localField])),
          }));
        }
      }
      if (stage.$unwind) {
        const fieldPath = typeof stage.$unwind === 'string' ? stage.$unwind : stage.$unwind.path;
        const field = fieldPath.replace('$', '');
        const preserveNull = stage.$unwind.preserveNullAndEmptyArrays || false;
        const unwound = [];
        result.forEach(doc => {
          if (Array.isArray(doc[field]) && doc[field].length > 0) {
            doc[field].forEach(item => unwound.push({ ...doc, [field]: item }));
          } else if (preserveNull) {
            unwound.push({ ...doc, [field]: doc[field]?.[0] || null });
          }
        });
        result = unwound;
      }
      if (stage.$limit) {
        result = result.slice(0, stage.$limit);
      }
      if (stage.$skip) {
        result = result.slice(stage.$skip);
      }
    }

    return result;
  }
}

// Collection registry (so $lookup can cross-reference)
const collections = {};

function createCollection(name) {
  const col = new LocalCollection(name);
  collections[name] = col;
  return col;
}

// Create the model-compatible objects
// Create the model-compatible objects
const UserModel = createCollection('users');
const VehicleModel = createCollection('vehicles');
const BookingModel = createCollection('bookings');
const OtpModel = createCollection('otps');
const AvailabilityModel = createCollection('availability');
const AdminModel = createCollection('admins');
const MaintenanceModel = createCollection('maintenance');
const PricingRuleModel = createCollection('pricingrules');

// Seed default data if collections are empty
async function seedDefaultData() {
  const bcrypt = require('bcryptjs');
  
  UserModel._load();
  if (UserModel.data.length === 0) {
    const userHash = await bcrypt.hash('password123', 10);
    UserModel.data = [
      {
        _id: 'user_1',
        userName: 'Test User',
        email: 'testuser@example.com',
        password: userHash,
        licenseNumber: 'DL1234567890',
        licenseFile: null,
        isLicenseVerified: true,
        isEmailVerified: true,
        isActive: 'Active',
        role: 'customer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    UserModel._save();
    console.log("🌱 Seeded default customer in localDb");
  }

  AdminModel._load();
  if (AdminModel.data.length === 0) {
    const adminHash = await bcrypt.hash('admin123', 10);
    AdminModel.data = [
      {
        _id: 'admin_1',
        adminName: 'Test Admin',
        email: 'admin@carrental.com',
        password: adminHash,
        phone: '9876543210',
        role: 'admin',
        isActive: 'Active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    AdminModel._save();
    console.log("🌱 Seeded default admin in localDb");
  }

  VehicleModel._load();
  if (VehicleModel.data.length === 0) {
    VehicleModel.data = [
      {
        _id: 'car_1',
        make: 'Tata',
        model: 'Nexon',
        type: 'SUV',
        year: 2022,
        vehicleImage: './img/card-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 2200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_2',
        make: 'Maruti Suzuki',
        model: 'Swift',
        type: 'Hatchback',
        year: 2021,
        vehicleImage: './img/card(1)-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 1200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_3',
        make: 'Honda',
        model: 'City',
        type: 'Sedan',
        year: 2021,
        vehicleImage: './img/card(3).png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 2500,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_4',
        make: 'Hyundai',
        model: 'Creta',
        type: 'SUV',
        year: 2021,
        vehicleImage: './img/card(4).png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 2500,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_5',
        make: 'Tata',
        model: 'Altroz',
        type: 'Hatchback',
        year: 2022,
        vehicleImage: './img/card(5).png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 1300,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_6',
        make: 'Tata',
        model: 'Nexon',
        type: 'SUV',
        year: 2022,
        vehicleImage: './img/card-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 2200,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_7',
        make: 'Mercedes-Benz',
        model: 'E-Class',
        type: 'Luxury Car',
        year: 2022,
        vehicleImage: './img/card-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 5000,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_8',
        make: 'BMW',
        model: '7 Series',
        type: 'Luxury Car',
        year: 2021,
        vehicleImage: './img/card-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 4800,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'car_9',
        make: 'Audi',
        model: 'A8',
        type: 'Luxury Car',
        year: 2022,
        vehicleImage: './img/card-car.png',
        fuelType: 'Petrol',
        seatingCapacity: 5,
        location: 'Salt Lake, Sector 5, Kolkata',
        isAvailable: true,
        dailyRate: 4700,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    VehicleModel._save();
    console.log("🌱 Seeded default vehicles in localDb");
  }
}

seedDefaultData().catch(console.error);

module.exports = {
  UserModel,
  VehicleModel,
  BookingModel,
  OtpModel,
  AvailabilityModel,
  AdminModel,
  MaintenanceModel,
  PricingRuleModel,
  LocalCollection,
  createCollection,
};
