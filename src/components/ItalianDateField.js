/**
 * Campo data personalizzato con formato italiano (gg/mm/aaaa)
 * Wrapper per Material-UI DatePicker con localizzazione italiana
 *
 * @component
 * @example
 * // Uso base
 * <ItalianDateField
 *   label="Data inizio"
 *   value="2026-02-05"
 *   onChange={(e) => setDate(e.target.value)}
 * />
 *
 * @example
 * // Con validazione min/max
 * <ItalianDateField
 *   label="Data fine"
 *   value={endDate}
 *   onChange={(e) => setEndDate(e.target.value)}
 *   min={startDate}
 *   required
 * />
 */
import React from 'react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { it } from 'date-fns/locale';
import { isValid } from 'date-fns';

/**
 * Campo data personalizzato con formato italiano
 *
 * @param {Object} props - Props del DatePicker
 * @param {string} props.label - Label del campo
 * @param {string} props.value - Valore in formato ISO (YYYY-MM-DD)
 * @param {function} props.onChange - Handler del cambio valore, riceve evento con target.value in formato ISO
 * @param {string} [props.helperText] - Testo di aiuto
 * @param {string} [props.min] - Data minima in formato ISO (YYYY-MM-DD)
 * @param {string} [props.max] - Data massima in formato ISO (YYYY-MM-DD)
 * @param {boolean} [props.required=false] - Campo obbligatorio
 * @param {boolean} [props.error=false] - Mostra stato di errore
 * @param {boolean} [props.fullWidth=true] - Occupa l'intera larghezza
 * @param {string} [props.margin="dense"] - Margine del campo
 * @returns {React.Component} Campo data localizzato in italiano
 */
const ItalianDateField = ({
  label,
  value,
  onChange,
  helperText,
  min,
  max,
  required = false,
  error = false,
  fullWidth = true,
  margin = "dense",
  ...otherProps
}) => {
  // Converti stringhe ISO in oggetti Date per il DatePicker
  const dateValue = value ? new Date(value + 'T00:00:00') : null;
  const minDate = min ? new Date(min + 'T00:00:00') : null;
  const maxDate = max ? new Date(max + 'T00:00:00') : null;

  /**
   * Gestisce il cambio data dal DatePicker
   * Converte l'oggetto Date in stringa ISO e chiama onChange
   * @param {Date|null} newDate - Nuova data selezionata
   */
  const handleDateChange = (newDate) => {
    if (newDate && !isNaN(newDate.getTime()) && isValid(newDate)) {
      const year = newDate.getFullYear();
      const month = String(newDate.getMonth() + 1).padStart(2, '0');
      const day = String(newDate.getDate()).padStart(2, '0');
      const isoString = `${year}-${month}-${day}`;

      // Simula un evento onChange come TextField
      onChange({ target: { value: isoString } });
    } else if (newDate === null) {
      onChange({ target: { value: '' } });
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={it}>
      <DatePicker
        label={label}
        value={dateValue}
        onChange={handleDateChange}
        minDate={minDate}
        maxDate={maxDate}
        format="dd/MM/yyyy"
        slotProps={{
          textField: {
            fullWidth: fullWidth,
            margin: margin,
            required: required,
            error: error,
            helperText: helperText,
            placeholder: "GG/MM/AAAA",
            ...otherProps
          },
          popper: {
            placement: 'auto',
            modifiers: [
              {
                name: 'flip',
                enabled: true,
                options: {
                  fallbackPlacements: ['top', 'bottom'],
                }
              },
              {
                name: 'preventOverflow',
                enabled: true,
                options: {
                  boundary: 'viewport',
                  padding: 8,
                }
              }
            ],
            sx: {
              zIndex: 1300,
              '& .MuiPaper-root': {
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }
            }
          }
        }}
      />
    </LocalizationProvider>
  );
};

export default ItalianDateField;
