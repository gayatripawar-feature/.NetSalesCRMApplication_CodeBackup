import React, { forwardRef } from 'react';
import Switch from 'react-switch';

const SwitchToggle = forwardRef((props, ref) => {
  return <Switch ref={ref} {...props} />;
});

export default SwitchToggle;