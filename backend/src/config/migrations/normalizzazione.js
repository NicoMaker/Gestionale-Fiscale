module.exports = [
  `UPDATE clienti_config_annuale SET col2_value = CASE col2_value
    WHEN 'Privato' THEN 'privato'
    WHEN 'Socio' THEN 'socio'
    WHEN 'Ditta Individuale' THEN 'ditta'
    WHEN 'Professionista' THEN 'professionista'
    ELSE col2_value END
  WHERE col2_value IN ('Privato','Socio','Ditta Individuale','Professionista')`,
  `UPDATE clienti_config_annuale SET col3_value = CASE col3_value
    WHEN 'Ordinario' THEN 'ordinario'
    WHEN 'Semplificato' THEN 'semplificato'
    WHEN 'Forfettario' THEN 'forfettario'
    WHEN 'Ordinaria' THEN 'ordinaria'
    WHEN 'Semplificata' THEN 'semplificata'
    ELSE col3_value END
  WHERE col3_value IN ('Ordinario','Semplificato','Forfettario','Ordinaria','Semplificata')`,
  `UPDATE clienti SET col2_value = CASE col2_value
    WHEN 'Privato' THEN 'privato'
    WHEN 'Socio' THEN 'socio'
    WHEN 'Ditta Individuale' THEN 'ditta'
    WHEN 'Professionista' THEN 'professionista'
    ELSE col2_value END
  WHERE col2_value IN ('Privato','Socio','Ditta Individuale','Professionista')`,
  `UPDATE clienti SET col3_value = CASE col3_value
    WHEN 'Ordinario' THEN 'ordinario'
    WHEN 'Semplificato' THEN 'semplificato'
    WHEN 'Forfettario' THEN 'forfettario'
    WHEN 'Ordinaria' THEN 'ordinaria'
    WHEN 'Semplificata' THEN 'semplificata'
    ELSE col3_value END
  WHERE col3_value IN ('Ordinario','Semplificato','Forfettario','Ordinaria','Semplificata')`,
  `UPDATE clienti_config_annuale SET periodicita = 'trimestrale'
  WHERE periodicita = 'annuale'
    AND id_sottotipologia IN (SELECT id FROM sottotipologie WHERE codice = 'ASS_SEMP')`,
];
