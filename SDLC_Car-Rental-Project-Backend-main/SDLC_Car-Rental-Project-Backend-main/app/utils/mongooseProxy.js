const mongoose = require("mongoose");
const modelResolver = require("./modelResolver");

const modelProxies = {};
const originalModel = mongoose.model.bind(mongoose);

mongoose.model = function(name, schema) {
  if (schema) {
    const original = originalModel(name, schema);
    
    // Create Proxy that routes queries to local JSON DB when MongoDB Atlas is offline
    const proxy = new Proxy(original, {
      get: function(target, prop, receiver) {
        const activeModel = modelResolver.getModel(name);
        // Prevent recursive routing when the active model returned is the proxy itself (receiver)
        if (activeModel && activeModel !== target && activeModel !== receiver) {
          const val = activeModel[prop];
          if (typeof val === 'function') {
            return val.bind(activeModel);
          }
          return val;
        }
        const val = target[prop];
        if (typeof val === 'function') {
          return val.bind(target);
        }
        return val;
      }
    });
    
    modelProxies[name] = proxy;
    return proxy;
  }
  
  if (modelProxies[name]) {
    return modelProxies[name];
  }
  
  try {
    return originalModel(name);
  } catch {
    return null;
  }
};
