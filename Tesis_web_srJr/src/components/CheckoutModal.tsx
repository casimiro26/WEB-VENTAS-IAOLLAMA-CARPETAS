import React, { useState, useEffect, useRef } from "react"
import { X, Lock, Shield, Check, Download, CreditCard, ShoppingBag, Receipt, Building, Smartphone } from "lucide-react"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { useStore } from "../context/StoreContext"
import jsPDF from "jspdf"

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
}

interface Region {
  id: string
  name: string
}

interface Province {
  id: string
  name: string
  regionId: string
}

interface District {
  id: string
  name: string
  provinceId: string
}

const REGIONS: Region[] = [
  { id: "01", name: "Amazonas" },
  { id: "02", name: "Áncash" },
  { id: "03", name: "Apurímac" },
  { id: "04", name: "Arequipa" },
  { id: "05", name: "Ayacucho" },
  { id: "06", name: "Cajamarca" },
  { id: "07", name: "Callao" },
  { id: "08", name: "Cusco" },
  { id: "09", name: "Huancavelica" },
  { id: "10", name: "Huánuco" },
  { id: "11", name: "Ica" },
  { id: "12", name: "Junín" },
  { id: "13", name: "La Libertad" },
  { id: "14", name: "Lambayeque" },
  { id: "15", name: "Lima" },
  { id: "16", name: "Loreto" },
  { id: "17", name: "Madre de Dios" },
  { id: "18", name: "Moquegua" },
  { id: "19", name: "Pasco" },
  { id: "20", name: "Piura" },
  { id: "21", name: "Puno" },
  { id: "22", name: "San Martín" },
  { id: "23", name: "Tacna" },
  { id: "24", name: "Tumbes" },
  { id: "25", name: "Ucayali" },
]

const PROVINCES: Province[] = [
  // Amazonas (01)
  { id: "0101", name: "Chachapoyas", regionId: "01" },
  { id: "0102", name: "Bagua", regionId: "01" },
  { id: "0103", name: "Bongará", regionId: "01" },
  { id: "0104", name: "Condorcanqui", regionId: "01" },
  { id: "0105", name: "Luya", regionId: "01" },
  { id: "0106", name: "Rodríguez de Mendoza", regionId: "01" },
  { id: "0107", name: "Utcubamba", regionId: "01" },

  // Áncash (02)
  { id: "0201", name: "Huaraz", regionId: "02" },
  { id: "0202", name: "Aija", regionId: "02" },
  { id: "0203", name: "Antonio Raimondi", regionId: "02" },
  { id: "0204", name: "Asunción", regionId: "02" },
  { id: "0205", name: "Bolognesi", regionId: "02" },
  { id: "0206", name: "Carhuaz", regionId: "02" },
  { id: "0207", name: "Carlos Fermín Fitzcarrald", regionId: "02" },
  { id: "0208", name: "Casma", regionId: "02" },
  { id: "0209", name: "Corongo", regionId: "02" },
  { id: "0210", name: "Huari", regionId: "02" },
  { id: "0211", name: "Huarmey", regionId: "02" },
  { id: "0212", name: "Huaylas", regionId: "02" },
  { id: "0213", name: "Mariscal Luzuriaga", regionId: "02" },
  { id: "0214", name: "Ocros", regionId: "02" },
  { id: "0215", name: "Pallasca", regionId: "02" },
  { id: "0216", name: "Pomabamba", regionId: "02" },
  { id: "0217", name: "Recuay", regionId: "02" },
  { id: "0218", name: "Santa", regionId: "02" },
  { id: "0219", name: "Sihuas", regionId: "02" },
  { id: "0220", name: "Yungay", regionId: "02" },

  // Apurímac (03)
  { id: "0301", name: "Abancay", regionId: "03" },
  { id: "0302", name: "Andahuaylas", regionId: "03" },
  { id: "0303", name: "Antabamba", regionId: "03" },
  { id: "0304", name: "Aymaraes", regionId: "03" },
  { id: "0305", name: "Cotabambas", regionId: "03" },
  { id: "0306", name: "Chincheros", regionId: "03" },
  { id: "0307", name: "Grau", regionId: "03" },

  // Arequipa (04)
  { id: "0401", name: "Arequipa", regionId: "04" },
  { id: "0402", name: "Camaná", regionId: "04" },
  { id: "0403", name: "Caravelí", regionId: "04" },
  { id: "0404", name: "Castilla", regionId: "04" },
  { id: "0405", name: "Caylloma", regionId: "04" },
  { id: "0406", name: "Condesuyos", regionId: "04" },
  { id: "0407", name: "Islay", regionId: "04" },
  { id: "0408", name: "La Unión", regionId: "04" },

  // Ayacucho (05)
  { id: "0501", name: "Huamanga", regionId: "05" },
  { id: "0502", name: "Cangallo", regionId: "05" },
  { id: "0503", name: "Huanca Sancos", regionId: "05" },
  { id: "0504", name: "Huanta", regionId: "05" },
  { id: "0505", name: "La Mar", regionId: "05" },
  { id: "0506", name: "Lucanas", regionId: "05" },
  { id: "0507", name: "Parinacochas", regionId: "05" },
  { id: "0508", name: "Páucar del Sara Sara", regionId: "05" },
  { id: "0509", name: "Sucre", regionId: "05" },
  { id: "0510", name: "Víctor Fajardo", regionId: "05" },
  { id: "0511", name: "Vilcashuamán", regionId: "05" },

  // Cajamarca (06)
  { id: "0601", name: "Cajamarca", regionId: "06" },
  { id: "0602", name: "Cajabamba", regionId: "06" },
  { id: "0603", name: "Celendín", regionId: "06" },
  { id: "0604", name: "Chota", regionId: "06" },
  { id: "0605", name: "Contumazá", regionId: "06" },
  { id: "0606", name: "Cutervo", regionId: "06" },
  { id: "0607", name: "Hualgayoc", regionId: "06" },
  { id: "0608", name: "Jaén", regionId: "06" },
  { id: "0609", name: "San Ignacio", regionId: "06" },
  { id: "0610", name: "San Marcos", regionId: "06" },
  { id: "0611", name: "San Miguel", regionId: "06" },
  { id: "0612", name: "San Pablo", regionId: "06" },
  { id: "0613", name: "Santa Cruz", regionId: "06" },

  // Callao (07)
  { id: "0701", name: "Callao", regionId: "07" },

  // Cusco (08)
  { id: "0801", name: "Cusco", regionId: "08" },
  { id: "0802", name: "Acomayo", regionId: "08" },
  { id: "0803", name: "Anta", regionId: "08" },
  { id: "0804", name: "Calca", regionId: "08" },
  { id: "0805", name: "Canas", regionId: "08" },
  { id: "0806", name: "Canchis", regionId: "08" },
  { id: "0807", name: "Chumbivilcas", regionId: "08" },
  { id: "0808", name: "Espinar", regionId: "08" },
  { id: "0809", name: "La Convención", regionId: "08" },
  { id: "0810", name: "Paruro", regionId: "08" },
  { id: "0811", name: "Paucartambo", regionId: "08" },
  { id: "0812", name: "Quispicanchi", regionId: "08" },
  { id: "0813", name: "Urubamba", regionId: "08" },

  // Huancavelica (09)
  { id: "0901", name: "Huancavelica", regionId: "09" },
  { id: "0902", name: "Acobamba", regionId: "09" },
  { id: "0903", name: "Angaraes", regionId: "09" },
  { id: "0904", name: "Castrovirreyna", regionId: "09" },
  { id: "0905", name: "Churcampa", regionId: "09" },
  { id: "0906", name: "Huaytará", regionId: "09" },
  { id: "0907", name: "Tayacaja", regionId: "09" },

  // Huánuco (10)
  { id: "1001", name: "Huánuco", regionId: "10" },
  { id: "1002", name: "Ambo", regionId: "10" },
  { id: "1003", name: "Dos de Mayo", regionId: "10" },
  { id: "1004", name: "Huacaybamba", regionId: "10" },
  { id: "1005", name: "Huamalíes", regionId: "10" },
  { id: "1006", name: "Leoncio Prado", regionId: "10" },
  { id: "1007", name: "Marañón", regionId: "10" },
  { id: "1008", name: "Pachitea", regionId: "10" },
  { id: "1009", name: "Puerto Inca", regionId: "10" },
  { id: "1010", name: "Lauricocha", regionId: "10" },
  { id: "1011", name: "Yarowilca", regionId: "10" },

  // Ica (11)
  { id: "1101", name: "Ica", regionId: "11" },
  { id: "1102", name: "Chincha", regionId: "11" },
  { id: "1103", name: "Nazca", regionId: "11" },
  { id: "1104", name: "Palpa", regionId: "11" },
  { id: "1105", name: "Pisco", regionId: "11" },

  // Junín (12)
  { id: "1201", name: "Huancayo", regionId: "12" },
  { id: "1202", name: "Concepción", regionId: "12" },
  { id: "1203", name: "Chanchamayo", regionId: "12" },
  { id: "1204", name: "Jauja", regionId: "12" },
  { id: "1205", name: "Junín", regionId: "12" },
  { id: "1206", name: "Satipo", regionId: "12" },
  { id: "1207", name: "Tarma", regionId: "12" },
  { id: "1208", name: "Yauli", regionId: "12" },
  { id: "1209", name: "Chupaca", regionId: "12" },

  // La Libertad (13)
  { id: "1301", name: "Trujillo", regionId: "13" },
  { id: "1302", name: "Ascope", regionId: "13" },
  { id: "1303", name: "Bolívar", regionId: "13" },
  { id: "1304", name: "Chepén", regionId: "13" },
  { id: "1305", name: "Julcán", regionId: "13" },
  { id: "1306", name: "Otuzco", regionId: "13" },
  { id: "1307", name: "Pacasmayo", regionId: "13" },
  { id: "1308", name: "Pataz", regionId: "13" },
  { id: "1309", name: "Sánchez Carrión", regionId: "13" },
  { id: "1310", name: "Santiago de Chuco", regionId: "13" },
  { id: "1311", name: "Gran Chimú", regionId: "13" },
  { id: "1312", name: "Virú", regionId: "13" },

  // Lambayeque (14)
  { id: "1401", name: "Chiclayo", regionId: "14" },
  { id: "1402", name: "Ferreñafe", regionId: "14" },
  { id: "1403", name: "Lambayeque", regionId: "14" },

  // Lima (15)
  { id: "1501", name: "Lima", regionId: "15" },
  { id: "1502", name: "Barranca", regionId: "15" },
  { id: "1503", name: "Cajatambo", regionId: "15" },
  { id: "1504", name: "Canta", regionId: "15" },
  { id: "1505", name: "Cañete", regionId: "15" },
  { id: "1506", name: "Huaral", regionId: "15" },
  { id: "1507", name: "Huarochirí", regionId: "15" },
  { id: "1508", name: "Huaura", regionId: "15" },
  { id: "1509", name: "Oyón", regionId: "15" },
  { id: "1510", name: "Yauyos", regionId: "15" },

  // Loreto (16)
  { id: "1601", name: "Maynas", regionId: "16" },
  { id: "1602", name: "Alto Amazonas", regionId: "16" },
  { id: "1603", name: "Loreto", regionId: "16" },
  { id: "1604", name: "Mariscal Ramón Castilla", regionId: "16" },
  { id: "1605", name: "Requena", regionId: "16" },
  { id: "1606", name: "Ucayali", regionId: "16" },
  { id: "1607", name: "Datem del Marañón", regionId: "16" },
  { id: "1608", name: "Putumayo", regionId: "16" },

  // Madre de Dios (17)
  { id: "1701", name: "Tambopata", regionId: "17" },
  { id: "1702", name: "Manu", regionId: "17" },
  { id: "1703", name: "Tahuamanu", regionId: "17" },

  // Moquegua (18)
  { id: "1801", name: "Mariscal Nieto", regionId: "18" },
  { id: "1802", name: "General Sánchez Cerro", regionId: "18" },
  { id: "1803", name: "Ilo", regionId: "18" },

  // Pasco (19)
  { id: "1901", name: "Pasco", regionId: "19" },
  { id: "1902", name: "Daniel Alcides Carrión", regionId: "19" },
  { id: "1903", name: "Oxapampa", regionId: "19" },

  // Piura (20)
  { id: "2001", name: "Piura", regionId: "20" },
  { id: "2002", name: "Ayabaca", regionId: "20" },
  { id: "2003", name: "Huancabamba", regionId: "20" },
  { id: "2004", name: "Morropón", regionId: "20" },
  { id: "2005", name: "Paita", regionId: "20" },
  { id: "2006", name: "Sullana", regionId: "20" },
  { id: "2007", name: "Talara", regionId: "20" },
  { id: "2008", name: "Sechura", regionId: "20" },

  // Puno (21)
  { id: "2101", name: "Puno", regionId: "21" },
  { id: "2102", name: "Azángaro", regionId: "21" },
  { id: "2103", name: "Carabaya", regionId: "21" },
  { id: "2104", name: "Chucuito", regionId: "21" },
  { id: "2105", name: "El Collao", regionId: "21" },
  { id: "2106", name: "Huancané", regionId: "21" },
  { id: "2107", name: "Lampa", regionId: "21" },
  { id: "2108", name: "Melgar", regionId: "21" },
  { id: "2109", name: "Moho", regionId: "21" },
  { id: "2110", name: "San Antonio de Putina", regionId: "21" },
  { id: "2111", name: "San Román", regionId: "21" },
  { id: "2112", name: "Sandia", regionId: "21" },
  { id: "2113", name: "Yunguyo", regionId: "21" },

  // San Martín (22)
  { id: "2201", name: "Moyobamba", regionId: "22" },
  { id: "2202", name: "Bellavista", regionId: "22" },
  { id: "2203", name: "El Dorado", regionId: "22" },
  { id: "2204", name: "Huallaga", regionId: "22" },
  { id: "2205", name: "Lamas", regionId: "22" },
  { id: "2206", name: "Mariscal Cáceres", regionId: "22" },
  { id: "2207", name: "Picota", regionId: "22" },
  { id: "2208", name: "Rioja", regionId: "22" },
  { id: "2209", name: "San Martín", regionId: "22" },
  { id: "2210", name: "Tocache", regionId: "22" },

  // Tacna (23)
  { id: "2301", name: "Tacna", regionId: "23" },
  { id: "2302", name: "Candarave", regionId: "23" },
  { id: "2303", name: "Jorge Basadre", regionId: "23" },
  { id: "2304", name: "Tarata", regionId: "23" },

  // Tumbes (24)
  { id: "2401", name: "Tumbes", regionId: "24" },
  { id: "2402", name: "Zarumilla", regionId: "24" },
  { id: "2403", name: "Contralmirante Villar", regionId: "24" },

  // Ucayali (25)
  { id: "2501", name: "Coronel Portillo", regionId: "25" },
  { id: "2502", name: "Atalaya", regionId: "25" },
  { id: "2503", name: "Padre Abad", regionId: "25" },
  { id: "2504", name: "Purús", regionId: "25" },
]

const DISTRICTS: District[] = [
// Amazonas - Chachapoyas (0101)
{ id: "010101", name: "Chachapoyas", provinceId: "0101" },
{ id: "010102", name: "Asunción", provinceId: "0101" },
{ id: "010103", name: "Balsas", provinceId: "0101" },
{ id: "010104", name: "Cheto", provinceId: "0101" },
{ id: "010105", name: "Chiliquin", provinceId: "0101" },
{ id: "010106", name: "Chuquibamba", provinceId: "0101" },
{ id: "010107", name: "Granada", provinceId: "0101" },
{ id: "010108", name: "Huancas", provinceId: "0101" },
{ id: "010109", name: "La Jalca", provinceId: "0101" },
{ id: "010110", name: "Leimebamba", provinceId: "0101" },
{ id: "010111", name: "Levanto", provinceId: "0101" },
{ id: "010112", name: "Magdalena", provinceId: "0101" },
{ id: "010113", name: "Mariscal Castilla", provinceId: "0101" },
{ id: "010114", name: "Molinopampa", provinceId: "0101" },
{ id: "010115", name: "Montevideo", provinceId: "0101" },
{ id: "010116", name: "Olleros", provinceId: "0101" },
{ id: "010117", name: "Quinjalca", provinceId: "0101" },
{ id: "010118", name: "San Francisco de Daguas", provinceId: "0101" },
{ id: "010119", name: "San Isidro de Maino", provinceId: "0101" },
{ id: "010120", name: "Soloco", provinceId: "0101" },
{ id: "010121", name: "Sonche", provinceId: "0101" },
// Amazonas - Bagua (0102)
{ id: "010201", name: "Bagua", provinceId: "0102" },
{ id: "010202", name: "Aramango", provinceId: "0102" },
{ id: "010203", name: "Copallin", provinceId: "0102" },
{ id: "010204", name: "El Parco", provinceId: "0102" },
{ id: "010205", name: "Imaza", provinceId: "0102" },
{ id: "010206", name: "La Peca", provinceId: "0102" },
// Amazonas - Bongará (0103)
{ id: "010301", name: "Jumbilla", provinceId: "0103" },
{ id: "010302", name: "Chisquilla", provinceId: "0103" },
{ id: "010303", name: "Churuja", provinceId: "0103" },
{ id: "010304", name: "Corosha", provinceId: "0103" },
{ id: "010305", name: "Cuispes", provinceId: "0103" },
{ id: "010306", name: "Florida", provinceId: "0103" },
{ id: "010307", name: "Jazan", provinceId: "0103" },
{ id: "010308", name: "Recta", provinceId: "0103" },
{ id: "010309", name: "San Carlos", provinceId: "0103" },
{ id: "010310", name: "Shipasbamba", provinceId: "0103" },
{ id: "010311", name: "Valera", provinceId: "0103" },
{ id: "010312", name: "Yambrasbamba", provinceId: "0103" },
// Amazonas - Condorcanqui (0104)
{ id: "010401", name: "Nieva", provinceId: "0104" },
{ id: "010402", name: "El Cenepa", provinceId: "0104" },
{ id: "010403", name: "Río Santiago", provinceId: "0104" },
// Amazonas - Luya (0105)
{ id: "010501", name: "Lamud", provinceId: "0105" },
{ id: "010502", name: "Camporredondo", provinceId: "0105" },
{ id: "010503", name: "Cocabamba", provinceId: "0105" },
{ id: "010504", name: "Colcamar", provinceId: "0105" },
{ id: "010505", name: "Conila", provinceId: "0105" },
{ id: "010506", name: "Inguilpata", provinceId: "0105" },
{ id: "010507", name: "Longuita", provinceId: "0105" },
{ id: "010508", name: "Lonya Chico", provinceId: "0105" },
{ id: "010509", name: "Luya", provinceId: "0105" },
{ id: "010510", name: "Luya Viejo", provinceId: "0105" },
{ id: "010511", name: "María", provinceId: "0105" },
{ id: "010512", name: "Ocalli", provinceId: "0105" },
{ id: "010513", name: "Ocumal", provinceId: "0105" },
{ id: "010514", name: "Pisuquia", provinceId: "0105" },
{ id: "010515", name: "Providencia", provinceId: "0105" },
{ id: "010516", name: "San Cristóbal", provinceId: "0105" },
{ id: "010517", name: "San Francisco del Yeso", provinceId: "0105" },
{ id: "010518", name: "San Jerónimo", provinceId: "0105" },
{ id: "010519", name: "San Juan de Lopecancha", provinceId: "0105" },
{ id: "010520", name: "Santa Catalina", provinceId: "0105" },
{ id: "010521", name: "Santo Tomás", provinceId: "0105" },
{ id: "010522", name: "Tingo", provinceId: "0105" },
{ id: "010523", name: "Trita", provinceId: "0105" },
// Amazonas - Rodríguez de Mendoza (0106)
{ id: "010601", name: "San Nicolás", provinceId: "0106" },
{ id: "010602", name: "Chirimoto", provinceId: "0106" },
{ id: "010603", name: "Cochamal", provinceId: "0106" },
{ id: "010604", name: "Huambo", provinceId: "0106" },
{ id: "010605", name: "Limabamba", provinceId: "0106" },
{ id: "010606", name: "Longar", provinceId: "0106" },
{ id: "010607", name: "Mariscal Benavides", provinceId: "0106" },
{ id: "010608", name: "Milpuc", provinceId: "0106" },
{ id: "010609", name: "Omia", provinceId: "0106" },
{ id: "010610", name: "Santa Rosa", provinceId: "0106" },
{ id: "010611", name: "Totora", provinceId: "0106" },
{ id: "010612", name: "Vista Alegre", provinceId: "0106" },
// Amazonas - Utcubamba (0107)
{ id: "010701", name: "Bagua Grande", provinceId: "0107" },
{ id: "010702", name: "Cajaruro", provinceId: "0107" },
{ id: "010703", name: "Cumba", provinceId: "0107" },
{ id: "010704", name: "El Milagro", provinceId: "0107" },
{ id: "010705", name: "Jamalca", provinceId: "0107" },
{ id: "010706", name: "Lonya Grande", provinceId: "0107" },
{ id: "010707", name: "Yamaluc", provinceId: "0107" },
// Áncash - Huaraz (0201)
{ id: "020101", name: "Huaraz", provinceId: "0201" },
{ id: "020102", name: "Cochabamba", provinceId: "0201" },
{ id: "020103", name: "Colcabamba", provinceId: "0201" },
{ id: "020104", name: "Huanchay", provinceId: "0201" },
{ id: "020105", name: "Independencia", provinceId: "0201" },
{ id: "020106", name: "Jangas", provinceId: "0201" },
{ id: "020107", name: "La Libertad", provinceId: "0201" },
{ id: "020108", name: "Olleros", provinceId: "0201" },
{ id: "020109", name: "Pampas Grande", provinceId: "0201" },
{ id: "020110", name: "Pariacoto", provinceId: "0201" },
{ id: "020111", name: "Pira", provinceId: "0201" },
{ id: "020112", name: "Tarica", provinceId: "0201" },
// Áncash - Aija (0202)
{ id: "020201", name: "Aija", provinceId: "0202" },
{ id: "020202", name: "Coris", provinceId: "0202" },
{ id: "020203", name: "Huacllan", provinceId: "0202" },
{ id: "020204", name: "La Merced", provinceId: "0202" },
{ id: "020205", name: "Succha", provinceId: "0202" },
// Áncash - Antonio Raymondi (0203)
{ id: "020301", name: "Llamellin", provinceId: "0203" },
{ id: "020302", name: "Aczo", provinceId: "0203" },
{ id: "020303", name: "Chaccho", provinceId: "0203" },
{ id: "020304", name: "Chingas", provinceId: "0203" },
{ id: "020305", name: "Mirgas", provinceId: "0203" },
{ id: "020306", name: "San Juan de Rontoy", provinceId: "0203" },
// Áncash - Asunción (0204)
{ id: "020401", name: "Chacas", provinceId: "0204" },
{ id: "020402", name: "Acochaca", provinceId: "0204" },
// Áncash - Bolognesi (0205)
{ id: "020501", name: "Chiquian", provinceId: "0205" },
{ id: "020502", name: "Abelardo Pardo Lezameta", provinceId: "0205" },
{ id: "020503", name: "Antonio Raymondi", provinceId: "0205" },
{ id: "020504", name: "Aquia", provinceId: "0205" },
{ id: "020505", name: "Cajacay", provinceId: "0205" },
{ id: "020506", name: "Canis", provinceId: "0205" },
{ id: "020507", name: "Colquioc", provinceId: "0205" },
{ id: "020508", name: "Huallanca", provinceId: "0205" },
{ id: "020509", name: "Huasta", provinceId: "0205" },
{ id: "020510", name: "Huayllacayan", provinceId: "0205" },
{ id: "020511", name: "La Primavera", provinceId: "0205" },
{ id: "020512", name: "Mangas", provinceId: "0205" },
{ id: "020513", name: "Pacllon", provinceId: "0205" },
{ id: "020514", name: "San Miguel de Corpanqui", provinceId: "0205" },
{ id: "020515", name: "Ticllos", provinceId: "0205" },
// Áncash - Carhuaz (0206)
{ id: "020601", name: "Carhuaz", provinceId: "0206" },
{ id: "020602", name: "Acopampa", provinceId: "0206" },
{ id: "020603", name: "Amashca", provinceId: "0206" },
{ id: "020604", name: "Anta", provinceId: "0206" },
{ id: "020605", name: "Ataquero", provinceId: "0206" },
{ id: "020606", name: "Marcara", provinceId: "0206" },
{ id: "020607", name: "Pariahuanca", provinceId: "0206" },
{ id: "020608", name: "San Miguel de Aco", provinceId: "0206" },
{ id: "020609", name: "Shilla", provinceId: "0206" },
{ id: "020610", name: "Tinco", provinceId: "0206" },
{ id: "020611", name: "Yungar", provinceId: "0206" },
// Áncash - Carlos F. Fitzcarrald (0207)
{ id: "020701", name: "San Luis", provinceId: "0207" },
{ id: "020702", name: "San Nicolás", provinceId: "0207" },
{ id: "020703", name: "Yauya", provinceId: "0207" },
// Áncash - Casma (0208)
{ id: "020801", name: "Casma", provinceId: "0208" },
{ id: "020802", name: "Buena Vista Alta", provinceId: "0208" },
{ id: "020803", name: "Comandante Noel", provinceId: "0208" },
{ id: "020804", name: "Yautan", provinceId: "0208" },
// Áncash - Corongo (0209)
{ id: "020901", name: "Corongo", provinceId: "0209" },
{ id: "020902", name: "Aco", provinceId: "0209" },
{ id: "020903", name: "Bambas", provinceId: "0209" },
{ id: "020904", name: "Cusca", provinceId: "0209" },
{ id: "020905", name: "La Pampa", provinceId: "0209" },
{ id: "020906", name: "Yanac", provinceId: "0209" },
{ id: "020907", name: "Yupan", provinceId: "0209" },
// Áncash - Huari (0210)
{ id: "021001", name: "Huari", provinceId: "0210" },
{ id: "021002", name: "Anra", provinceId: "0210" },
{ id: "021003", name: "Cajay", provinceId: "0210" },
{ id: "021004", name: "Chavin de Huantar", provinceId: "0210" },
{ id: "021005", name: "Huacachi", provinceId: "0210" },
{ id: "021006", name: "Huacchis", provinceId: "0210" },
{ id: "021007", name: "Huachis", provinceId: "0210" },
{ id: "021008", name: "Huantar", provinceId: "0210" },
{ id: "021009", name: "Masin", provinceId: "0210" },
{ id: "021010", name: "Paucas", provinceId: "0210" },
{ id: "021011", name: "Ponto", provinceId: "0210" },
{ id: "021012", name: "Rahuapampa", provinceId: "0210" },
{ id: "021013", name: "Rapayan", provinceId: "0210" },
{ id: "021014", name: "San Marcos", provinceId: "0210" },
{ id: "021015", name: "San Pedro de Chana", provinceId: "0210" },
{ id: "021016", name: "Uco", provinceId: "0210" },
// Áncash - Huarmey (0211)
{ id: "021101", name: "Huarmey", provinceId: "0211" },
{ id: "021102", name: "Cochapeti", provinceId: "0211" },
{ id: "021103", name: "Culebras", provinceId: "0211" },
{ id: "021104", name: "Huayan", provinceId: "0211" },
{ id: "021105", name: "Malvas", provinceId: "0211" },
// Áncash - Huaylas (0212)
{ id: "021201", name: "Caraz", provinceId: "0212" },
{ id: "021202", name: "Huallanca", provinceId: "0212" },
{ id: "021203", name: "Huata", provinceId: "0212" },
{ id: "021204", name: "Huaylas", provinceId: "0212" },
{ id: "021205", name: "Mato", provinceId: "0212" },
{ id: "021206", name: "Pamparomas", provinceId: "0212" },
{ id: "021207", name: "Pueblo Libre", provinceId: "0212" },
{ id: "021208", name: "Santa Cruz", provinceId: "0212" },
{ id: "021209", name: "Santo Toribio", provinceId: "0212" },
{ id: "021210", name: "Yuracmarca", provinceId: "0212" },
// Áncash - Mariscal Luzuriaga (0213)
{ id: "021301", name: "Piscobamba", provinceId: "0213" },
{ id: "021302", name: "Casca", provinceId: "0213" },
{ id: "021303", name: "Eleazar Guzmán Barrón", provinceId: "0213" },
{ id: "021304", name: "Fidel Olivas Escudero", provinceId: "0213" },
{ id: "021305", name: "Llama", provinceId: "0213" },
{ id: "021306", name: "Llumpa", provinceId: "0213" },
{ id: "021307", name: "Lucma", provinceId: "0213" },
{ id: "021308", name: "Musga", provinceId: "0213" },
// Áncash - Ocros (0214)
{ id: "021401", name: "Ocros", provinceId: "0214" },
{ id: "021402", name: "Acas", provinceId: "0214" },
{ id: "021403", name: "Cajamarquilla", provinceId: "0214" },
{ id: "021404", name: "Carhuapampa", provinceId: "0214" },
{ id: "021405", name: "Cochas", provinceId: "0214" },
{ id: "021406", name: "Congas", provinceId: "0214" },
{ id: "021407", name: "Llipata", provinceId: "0214" },
{ id: "021408", name: "Navan", provinceId: "0214" },
{ id: "021409", name: "San Cristóbal de Rajan", provinceId: "0214" },
{ id: "021410", name: "San Pedro", provinceId: "0214" },
// Áncash - Pallasca (0215)
{ id: "021501", name: "Cabana", provinceId: "0215" },
{ id: "021502", name: "Bolognesi", provinceId: "0215" },
{ id: "021503", name: "Conchucos", provinceId: "0215" },
{ id: "021504", name: "Huacaschuque", provinceId: "0215" },
{ id: "021505", name: "Huandoval", provinceId: "0215" },
{ id: "021506", name: "Lacabamba", provinceId: "0215" },
{ id: "021507", name: "Llapo", provinceId: "0215" },
{ id: "021508", name: "Pallasca", provinceId: "0215" },
{ id: "021509", name: "Pampas", provinceId: "0215" },
{ id: "021510", name: "Santa Rosa", provinceId: "0215" },
{ id: "021511", name: "Tauca", provinceId: "0215" },
// Áncash - Pomabamba (0216)
{ id: "021601", name: "Pomabamba", provinceId: "0216" },
{ id: "021602", name: "Huayllan", provinceId: "0216" },
{ id: "021603", name: "Parobamba", provinceId: "0216" },
{ id: "021604", name: "Quinuabamba", provinceId: "0216" },
// Áncash - Recuay (0217)
{ id: "021701", name: "Recuay", provinceId: "0217" },
{ id: "021702", name: "Catac", provinceId: "0217" },
{ id: "021703", name: "Cotaparaco", provinceId: "0217" },
{ id: "021704", name: "Huayllapampa", provinceId: "0217" },
{ id: "021705", name: "Llacllin", provinceId: "0217" },
{ id: "021706", name: "Marca", provinceId: "0217" },
{ id: "021707", name: "Pampas Chico", provinceId: "0217" },
{ id: "021708", name: "Pararin", provinceId: "0217" },
{ id: "021709", name: "Tapacocha", provinceId: "0217" },
{ id: "021710", name: "Ticapampa", provinceId: "0217" },
// Áncash - Santa (0218)
{ id: "021801", name: "Chimbote", provinceId: "0218" },
{ id: "021802", name: "Cáceres del Perú", provinceId: "0218" },
{ id: "021803", name: "Coishco", provinceId: "0218" },
{ id: "021804", name: "Macate", provinceId: "0218" },
{ id: "021805", name: "Moro", provinceId: "0218" },
{ id: "021806", name: "Nepeña", provinceId: "0218" },
{ id: "021807", name: "Samanco", provinceId: "0218" },
{ id: "021808", name: "Santa", provinceId: "0218" },
{ id: "021809", name: "Nuevo Chimbote", provinceId: "0218" },
// Áncash - Sihuas (0219)
{ id: "021901", name: "Sihuas", provinceId: "0219" },
{ id: "021902", name: "Acobamba", provinceId: "0219" },
{ id: "021903", name: "Alfonso Ugarte", provinceId: "0219" },
{ id: "021904", name: "Cashapampa", provinceId: "0219" },
{ id: "021905", name: "Chingalpo", provinceId: "0219" },
{ id: "021906", name: "Huayllabamba", provinceId: "0219" },
{ id: "021907", name: "Quiches", provinceId: "0219" },
{ id: "021908", name: "Ragash", provinceId: "0219" },
{ id: "021909", name: "San Juan", provinceId: "0219" },
{ id: "021910", name: "Sicsibamba", provinceId: "0219" },
// Áncash - Yungay (0220)
{ id: "022001", name: "Yungay", provinceId: "0220" },
{ id: "022002", name: "Cascapara", provinceId: "0220" },
{ id: "022003", name: "Mancos", provinceId: "0220" },
{ id: "022004", name: "Matacoto", provinceId: "0220" },
{ id: "022005", name: "Quillo", provinceId: "0220" },
{ id: "022006", name: "Ranrahirca", provinceId: "0220" },
{ id: "022007", name: "Shupluy", provinceId: "0220" },
{ id: "022008", name: "Yanama", provinceId: "0220" },
// Apurímac - Abancay (0301)
{ id: "030101", name: "Abancay", provinceId: "0301" },
{ id: "030102", name: "Chacoche", provinceId: "0301" },
{ id: "030103", name: "Circa", provinceId: "0301" },
{ id: "030104", name: "Curahuasi", provinceId: "0301" },
{ id: "030105", name: "Huanipaca", provinceId: "0301" },
{ id: "030106", name: "Lambrama", provinceId: "0301" },
{ id: "030107", name: "Pichirhua", provinceId: "0301" },
{ id: "030108", name: "San Pedro de Cachora", provinceId: "0301" },
{ id: "030109", name: "Tamburco", provinceId: "0301" },
// Apurímac - Antabamba (0302)
{ id: "030201", name: "Antabamba", provinceId: "0302" },
{ id: "030202", name: "El Oro", provinceId: "0302" },
{ id: "030203", name: "Huaquirca", provinceId: "0302" },
{ id: "030204", name: "Juan Espinoza Medrano", provinceId: "0302" },
{ id: "030205", name: "Oropesa", provinceId: "0302" },
{ id: "030206", name: "Pachaconas", provinceId: "0302" },
{ id: "030207", name: "Sabaino", provinceId: "0302" },
// Apurímac - Aymaraes (0303)
{ id: "030301", name: "Chalhuanca", provinceId: "0303" },
{ id: "030302", name: "Capaya", provinceId: "0303" },
{ id: "030303", name: "Caraybamba", provinceId: "0303" },
{ id: "030304", name: "Chapimarca", provinceId: "0303" },
{ id: "030305", name: "Colcabamba", provinceId: "0303" },
{ id: "030306", name: "Cotaruse", provinceId: "0303" },
{ id: "030307", name: "Ihuayllo", provinceId: "0303" },
{ id: "030308", name: "Justo Apu Sahuaraura", provinceId: "0303" },
{ id: "030309", name: "Lucre", provinceId: "0303" },
{ id: "030310", name: "Pocohuanca", provinceId: "0303" },
{ id: "030311", name: "San Juan de Chacña", provinceId: "0303" },
{ id: "030312", name: "Sañayca", provinceId: "0303" },
{ id: "030313", name: "Soraya", provinceId: "0303" },
{ id: "030314", name: "Tapairihua", provinceId: "0303" },
{ id: "030315", name: "Tintay", provinceId: "0303" },
{ id: "030316", name: "Toraya", provinceId: "0303" },
{ id: "030317", name: "Yanaca", provinceId: "0303" },
// Apurímac - Cotabambas (0304)
{ id: "030401", name: "Tambobamba", provinceId: "0304" },
{ id: "030402", name: "Cotabambas", provinceId: "0304" },
{ id: "030403", name: "Coyllurqui", provinceId: "0304" },
{ id: "030404", name: "Haquira", provinceId: "0304" },
{ id: "030405", name: "Mara", provinceId: "0304" },
{ id: "030406", name: "Challhuahuacho", provinceId: "0304" },
// Apurímac - Grau (0305)
{ id: "030501", name: "Chuquibambilla", provinceId: "0305" },
{ id: "030502", name: "Curasco", provinceId: "0305" },
{ id: "030503", name: "Curpahuasi", provinceId: "0305" },
{ id: "030504", name: "Gamarra", provinceId: "0305" },
{ id: "030505", name: "Huayllati", provinceId: "0305" },
{ id: "030506", name: "Mamara", provinceId: "0305" },
{ id: "030507", name: "Micaela Bastidas", provinceId: "0305" },
{ id: "030508", name: "Pataypampa", provinceId: "0305" },
{ id: "030509", name: "Progreso", provinceId: "0305" },
{ id: "030510", name: "San Antonio", provinceId: "0305" },
{ id: "030511", name: "Santa Rosa", provinceId: "0305" },
{ id: "030512", name: "Turpay", provinceId: "0305" },
{ id: "030513", name: "Vilcabamba", provinceId: "0305" },
{ id: "030514", name: "Virundo", provinceId: "0305" },
// Apurímac - Chincheros (0306)
{ id: "030601", name: "Chincheros", provinceId: "0306" },
{ id: "030602", name: "Anco_Huallo", provinceId: "0306" },
{ id: "030603", name: "Cocharcas", provinceId: "0306" },
{ id: "030604", name: "Huaccana", provinceId: "0306" },
{ id: "030605", name: "Ocobamba", provinceId: "0306" },
{ id: "030606", name: "Ongoy", provinceId: "0306" },
{ id: "030607", name: "Uranmarca", provinceId: "0306" },
{ id: "030608", name: "Ranracancha", provinceId: "0306" },
{ id: "030609", name: "Rocchacc", provinceId: "0306" },
{ id: "030610", name: "El Porvenir", provinceId: "0306" },
{ id: "030611", name: "Los Chankas", provinceId: "0306" },
// Apurímac - Andahuaylas (0307)
{ id: "030701", name: "Andahuaylas", provinceId: "0307" },
{ id: "030702", name: "Andarapa", provinceId: "0307" },
{ id: "030703", name: "Chiara", provinceId: "0307" },
{ id: "030704", name: "Huancarama", provinceId: "0307" },
{ id: "030705", name: "Huancaray", provinceId: "0307" },
{ id: "030706", name: "Huayana", provinceId: "0307" },
{ id: "030707", name: "Kishuara", provinceId: "0307" },
{ id: "030708", name: "Pacobamba", provinceId: "0307" },
{ id: "030709", name: "Pacucha", provinceId: "0307" },
{ id: "030710", name: "Pampachiri", provinceId: "0307" },
{ id: "030711", name: "Pomacocha", provinceId: "0307" },
{ id: "030712", name: "San Antonio de Cachi", provinceId: "0307" },
{ id: "030713", name: "San Jerónimo", provinceId: "0307" },
{ id: "030714", name: "San Miguel de Chaccrampa", provinceId: "0307" },
{ id: "030715", name: "Santa María de Chicmo", provinceId: "0307" },
{ id: "030716", name: "Talavera", provinceId: "0307" },
{ id: "030717", name: "Tumay Huaraca", provinceId: "0307" },
{ id: "030718", name: "Turpo", provinceId: "0307" },
{ id: "030719", name: "Kaquiabamba", provinceId: "0307" },
{ id: "030720", name: "José María Arguedas", provinceId: "0307" },
// Arequipa - Arequipa (0401)
{ id: "040101", name: "Arequipa", provinceId: "0401" },
{ id: "040102", name: "Alto Selva Alegre", provinceId: "0401" },
{ id: "040103", name: "Cayma", provinceId: "0401" },
{ id: "040104", name: "Cerro Colorado", provinceId: "0401" },
{ id: "040105", name: "Characato", provinceId: "0401" },
{ id: "040106", name: "Chiguata", provinceId: "0401" },
{ id: "040107", name: "Jacobo Hunter", provinceId: "0401" },
{ id: "040108", name: "La Joya", provinceId: "0401" },
{ id: "040109", name: "Mariano Melgar", provinceId: "0401" },
{ id: "040110", name: "Miraflores", provinceId: "0401" },
{ id: "040111", name: "Mollebaya", provinceId: "0401" },
{ id: "040112", name: "Paucarpata", provinceId: "0401" },
{ id: "040113", name: "Pocsi", provinceId: "0401" },
{ id: "040114", name: "Polobaya", provinceId: "0401" },
{ id: "040115", name: "Quequeña", provinceId: "0401" },
{ id: "040116", name: "Sabandia", provinceId: "0401" },
{ id: "040117", name: "Sachaca", provinceId: "0401" },
{ id: "040118", name: "San Juan de Siguas", provinceId: "0401" },
{ id: "040119", name: "San Juan de Tarucani", provinceId: "0401" },
{ id: "040120", name: "Santa Isabel de Siguas", provinceId: "0401" },
{ id: "040121", name: "Santa Rita de Siguas", provinceId: "0401" },
{ id: "040122", name: "Socabaya", provinceId: "0401" },
{ id: "040123", name: "Tiabaya", provinceId: "0401" },
{ id: "040124", name: "Uchumayo", provinceId: "0401" },
{ id: "040125", name: "Vitor", provinceId: "0401" },
{ id: "040126", name: "Yanahuara", provinceId: "0401" },
{ id: "040127", name: "Yarabamba", provinceId: "0401" },
{ id: "040128", name: "Yura", provinceId: "0401" },
{ id: "040129", name: "José Luis Bustamante Y Rivero", provinceId: "0401" },
// Arequipa - Camaná (0402)
{ id: "040201", name: "Camaná", provinceId: "0402" },
{ id: "040202", name: "José María Quimper", provinceId: "0402" },
{ id: "040203", name: "Mariano Nicolás Valcárcel", provinceId: "0402" },
{ id: "040204", name: "Mariscal Cáceres", provinceId: "0402" },
{ id: "040205", name: "Nicolás de Piérola", provinceId: "0402" },
{ id: "040206", name: "Ocoña", provinceId: "0402" },
{ id: "040207", name: "Quilca", provinceId: "0402" },
{ id: "040208", name: "Samuel Pastor", provinceId: "0402" },
// Arequipa - Caravelí (0403)
{ id: "040301", name: "Caravelí", provinceId: "0403" },
{ id: "040302", name: "Acarí", provinceId: "0403" },
{ id: "040303", name: "Atico", provinceId: "0403" },
{ id: "040304", name: "Atiquipa", provinceId: "0403" },
{ id: "040305", name: "Bella Unión", provinceId: "0403" },
{ id: "040306", name: "Cahuacho", provinceId: "0403" },
{ id: "040307", name: "Chala", provinceId: "0403" },
{ id: "040308", name: "Chaparra", provinceId: "0403" },
{ id: "040309", name: "Huanuhuanu", provinceId: "0403" },
{ id: "040310", name: "Jaqui", provinceId: "0403" },
{ id: "040311", name: "Lomas", provinceId: "0403" },
{ id: "040312", name: "Quicacha", provinceId: "0403" },
{ id: "040313", name: "Yauca", provinceId: "0403" },
// Arequipa - Castilla (0404)
{ id: "040401", name: "Aplao", provinceId: "0404" },
{ id: "040402", name: "Andagua", provinceId: "0404" },
{ id: "040403", name: "Ayo", provinceId: "0404" },
{ id: "040404", name: "Chachas", provinceId: "0404" },
{ id: "040405", name: "Chilcaymarca", provinceId: "0404" },
{ id: "040406", name: "Choco", provinceId: "0404" },
{ id: "040407", name: "Huancarqui", provinceId: "0404" },
{ id: "040408", name: "Machaguay", provinceId: "0404" },
{ id: "040409", name: "Orcopampa", provinceId: "0404" },
{ id: "040410", name: "Pampacolca", provinceId: "0404" },
{ id: "040411", name: "Tipan", provinceId: "0404" },
{ id: "040412", name: "Uñon", provinceId: "0404" },
{ id: "040413", name: "Uraca", provinceId: "0404" },
{ id: "040414", name: "Viraco", provinceId: "0404" },
// Arequipa - Caylloma (0405)
{ id: "040501", name: "Chivay", provinceId: "0405" },
{ id: "040502", name: "Achoma", provinceId: "0405" },
{ id: "040503", name: "Cabanaconde", provinceId: "0405" },
{ id: "040504", name: "Callalli", provinceId: "0405" },
{ id: "040505", name: "Caylloma", provinceId: "0405" },
{ id: "040506", name: "Coporaque", provinceId: "0405" },
{ id: "040507", name: "Huambo", provinceId: "0405" },
{ id: "040508", name: "Huanca", provinceId: "0405" },
{ id: "040509", name: "Ichupampa", provinceId: "0405" },
{ id: "040510", name: "Lari", provinceId: "0405" },
{ id: "040511", name: "Lluta", provinceId: "0405" },
{ id: "040512", name: "Maca", provinceId: "0405" },
{ id: "040513", name: "Madrigal", provinceId: "0405" },
{ id: "040514", name: "San Antonio de Chuca", provinceId: "0405" },
{ id: "040515", name: "Sibayo", provinceId: "0405" },
{ id: "040516", name: "Tapay", provinceId: "0405" },
{ id: "040517", name: "Tisco", provinceId: "0405" },
{ id: "040518", name: "Tuti", provinceId: "0405" },
{ id: "040519", name: "Yanque", provinceId: "0405" },
{ id: "040520", name: "Majes", provinceId: "0405" },
// Arequipa - Condesuyos (0406)
{ id: "040601", name: "Chuquibamba", provinceId: "0406" },
{ id: "040602", name: "Andaray", provinceId: "0406" },
{ id: "040603", name: "Cayarani", provinceId: "0406" },
{ id: "040604", name: "Chichas", provinceId: "0406" },
{ id: "040605", name: "Iray", provinceId: "0406" },
{ id: "040606", name: "Río Grande", provinceId: "0406" },
{ id: "040607", name: "Salamanca", provinceId: "0406" },
{ id: "040608", name: "Yanaquihua", provinceId: "0406" },
// Arequipa - Islay (0407)
{ id: "040701", name: "Mollendo", provinceId: "0407" },
{ id: "040702", name: "Cocachacra", provinceId: "0407" },
{ id: "040703", name: "Dean Valdivia", provinceId: "0407" },
{ id: "040704", name: "Islay", provinceId: "0407" },
{ id: "040705", name: "Mejia", provinceId: "0407" },
{ id: "040706", name: "Punta de Bombón", provinceId: "0407" },
// Arequipa - La Unión (0408)
{ id: "040801", name: "Cotahuasi", provinceId: "0408" },
{ id: "040802", name: "Alca", provinceId: "0408" },
{ id: "040803", name: "Charcana", provinceId: "0408" },
{ id: "040804", name: "Huaynacotas", provinceId: "0408" },
{ id: "040805", name: "Pampamarca", provinceId: "0408" },
{ id: "040806", name: "Puyca", provinceId: "0408" },
{ id: "040807", name: "Quechualla", provinceId: "0408" },
{ id: "040808", name: "Sayla", provinceId: "0408" },
{ id: "040809", name: "Tauria", provinceId: "0408" },
{ id: "040810", name: "Tomepampa", provinceId: "0408" },
{ id: "040811", name: "Toro", provinceId: "0408" },
// Ayacucho - Cangallo (0501)
{ id: "050101", name: "Cangallo", provinceId: "0501" },
{ id: "050102", name: "Chuschi", provinceId: "0501" },
{ id: "050103", name: "Los Morochucos", provinceId: "0501" },
{ id: "050104", name: "María Parado de Bellido", provinceId: "0501" },
{ id: "050105", name: "Paras", provinceId: "0501" },
{ id: "050106", name: "Totos", provinceId: "0501" },
// Ayacucho - Huanta (0502)
{ id: "050201", name: "Huanta", provinceId: "0502" },
{ id: "050202", name: "Ayahuanco", provinceId: "0502" },
{ id: "050203", name: "Huamanguilla", provinceId: "0502" },
{ id: "050204", name: "Iguain", provinceId: "0502" },
{ id: "050205", name: "Luricocha", provinceId: "0502" },
{ id: "050206", name: "Santillana", provinceId: "0502" },
{ id: "050207", name: "Sivia", provinceId: "0502" },
{ id: "050208", name: "Llochegua", provinceId: "0502" },
{ id: "050209", name: "Canayre", provinceId: "0502" },
{ id: "050210", name: "Uchuraccay", provinceId: "0502" },
{ id: "050211", name: "Pucacolpa", provinceId: "0502" },
{ id: "050212", name: "Chaca", provinceId: "0502" },
// Ayacucho - Huamanga (0503)
{ id: "050301", name: "Ayacucho", provinceId: "0503" },
{ id: "050302", name: "Acocro", provinceId: "0503" },
{ id: "050303", name: "Acos Vinchos", provinceId: "0503" },
{ id: "050304", name: "Carmen Alto", provinceId: "0503" },
{ id: "050305", name: "Chiara", provinceId: "0503" },
{ id: "050306", name: "Ocros", provinceId: "0503" },
{ id: "050307", name: "Pacaycasa", provinceId: "0503" },
{ id: "050308", name: "Quinua", provinceId: "0503" },
{ id: "050309", name: "San José de Ticllas", provinceId: "0503" },
{ id: "050310", name: "San Juan Bautista", provinceId: "0503" },
{ id: "050311", name: "Santiago de Pischa", provinceId: "0503" },
{ id: "050312", name: "Socos", provinceId: "0503" },
{ id: "050313", name: "Tambillo", provinceId: "0503" },
{ id: "050314", name: "Vinchos", provinceId: "0503" },
{ id: "050315", name: "Jesús Nazareno", provinceId: "0503" },
{ id: "050316", name: "Andrés Avelino Cáceres Dorregaray", provinceId: "0503" },
// Ayacucho - Huanca Sancos (0504)
{ id: "050401", name: "Sancos", provinceId: "0504" },
{ id: "050402", name: "Carapo", provinceId: "0504" },
{ id: "050403", name: "Sacsamarca", provinceId: "0504" },
{ id: "050404", name: "Santiago de Lucanamarca", provinceId: "0504" },
// Ayacucho - La Mar (0505)
{ id: "050501", name: "San Miguel", provinceId: "0505" },
{ id: "050502", name: "Anco", provinceId: "0505" },
{ id: "050503", name: "Ayna", provinceId: "0505" },
{ id: "050504", name: "Chilcas", provinceId: "0505" },
{ id: "050505", name: "Chungui", provinceId: "0505" },
{ id: "050506", name: "Luis Carranza", provinceId: "0505" },
{ id: "050507", name: "Santa Rosa", provinceId: "0505" },
{ id: "050508", name: "Tambo", provinceId: "0505" },
{ id: "050509", name: "Samugari", provinceId: "0505" },
{ id: "050510", name: "Anchihuay", provinceId: "0505" },
{ id: "050511", name: "Oronccoy", provinceId: "0505" },
// Ayacucho - Lucanas (0506)
{ id: "050601", name: "Puquio", provinceId: "0506" },
{ id: "050602", name: "Aucara", provinceId: "0506" },
{ id: "050603", name: "Cabana", provinceId: "0506" },
{ id: "050604", name: "Carmen Salcedo", provinceId: "0506" },
{ id: "050605", name: "Chaviña", provinceId: "0506" },
{ id: "050606", name: "Chipao", provinceId: "0506" },
{ id: "050607", name: "Huac-Huas", provinceId: "0506" },
{ id: "050608", name: "Laramate", provinceId: "0506" },
{ id: "050609", name: "Leoncio Prado", provinceId: "0506" },
{ id: "050610", name: "Llauta", provinceId: "0506" },
{ id: "050611", name: "Lucanas", provinceId: "0506" },
{ id: "050612", name: "Ocaña", provinceId: "0506" },
{ id: "050613", name: "Otoca", provinceId: "0506" },
{ id: "050614", name: "Saisa", provinceId: "0506" },
{ id: "050615", name: "San Cristóbal", provinceId: "0506" },
{ id: "050616", name: "San Juan", provinceId: "0506" },
{ id: "050617", name: "San Pedro", provinceId: "0506" },
{ id: "050618", name: "San Pedro de Palco", provinceId: "0506" },
{ id: "050619", name: "Sancos", provinceId: "0506" },
{ id: "050620", name: "Santa Ana de Huaycahuacho", provinceId: "0506" },
{ id: "050621", name: "Santa Lucía", provinceId: "0506" },
// Ayacucho - Parinacochas (0507)
{ id: "050701", name: "Coracora", provinceId: "0507" },
{ id: "050702", name: "Chumpi", provinceId: "0507" },
{ id: "050703", name: "Coronel Castañeda", provinceId: "0507" },
{ id: "050704", name: "Pacapausa", provinceId: "0507" },
{ id: "050705", name: "Pullo", provinceId: "0507" },
{ id: "050706", name: "Puyusca", provinceId: "0507" },
{ id: "050707", name: "San Francisco de Ravacayco", provinceId: "0507" },
{ id: "050708", name: "Upahuacho", provinceId: "0507" },
// Ayacucho - Páucar del Sara Sara (0508)
{ id: "050801", name: "Pausa", provinceId: "0508" },
{ id: "050802", name: "Colta", provinceId: "0508" },
{ id: "050803", name: "Corculla", provinceId: "0508" },
{ id: "050804", name: "Lampa", provinceId: "0508" },
{ id: "050805", name: "Marcabamba", provinceId: "0508" },
{ id: "050806", name: "Oyolo", provinceId: "0508" },
{ id: "050807", name: "Pararca", provinceId: "0508" },
{ id: "050808", name: "San Javier de Alpabamba", provinceId: "0508" },
{ id: "050809", name: "San José de Ushua", provinceId: "0508" },
{ id: "050810", name: "Sara Sara", provinceId: "0508" },
// Ayacucho - Sucre (0509)
{ id: "050901", name: "Querobamba", provinceId: "0509" },
{ id: "050902", name: "Belén", provinceId: "0509" },
{ id: "050903", name: "Chalcos", provinceId: "0509" },
{ id: "050904", name: "Chilcayoc", provinceId: "0509" },
{ id: "050905", name: "Huacaña", provinceId: "0509" },
{ id: "050906", name: "Morcolla", provinceId: "0509" },
{ id: "050907", name: "Paico", provinceId: "0509" },
{ id: "050908", name: "San Pedro de Larcay", provinceId: "0509" },
{ id: "050909", name: "San Salvador de Quije", provinceId: "0509" },
{ id: "050910", name: "Santiago de Paucaray", provinceId: "0509" },
{ id: "050911", name: "Soras", provinceId: "0509" },
// Ayacucho - Víctor Fajardo (0510)
{ id: "051001", name: "Huancapi", provinceId: "0510" },
{ id: "051002", name: "Alcamenca", provinceId: "0510" },
{ id: "051003", name: "Apongo", provinceId: "0510" },
{ id: "051004", name: "Asquipata", provinceId: "0510" },
{ id: "051005", name: "Canaria", provinceId: "0510" },
{ id: "051006", name: "Cayara", provinceId: "0510" },
{ id: "051007", name: "Colca", provinceId: "0510" },
{ id: "051008", name: "Huamanquiquia", provinceId: "0510" },
{ id: "051009", name: "Huancaraylla", provinceId: "0510" },
{ id: "051010", name: "Hualla", provinceId: "0510" },
{ id: "051011", name: "Sarhua", provinceId: "0510" },
{ id: "051012", name: "Vilcanchos", provinceId: "0510" },
// Ayacucho - Vilcashuamán (0511)
{ id: "051101", name: "Vilcas Huaman", provinceId: "0511" },
{ id: "051102", name: "Accomarca", provinceId: "0511" },
{ id: "051103", name: "Carhuanca", provinceId: "0511" },
{ id: "051104", name: "Concepción", provinceId: "0511" },
{ id: "051105", name: "Huambalpa", provinceId: "0511" },
{ id: "051106", name: "Independencia", provinceId: "0511" },
{ id: "051107", name: "Saurama", provinceId: "0511" },
{ id: "051108", name: "Vischongo", provinceId: "0511" },
// Cajamarca - Cajamarca (0601)
{ id: "060101", name: "Cajamarca", provinceId: "0601" },
{ id: "060102", name: "Asunción", provinceId: "0601" },
{ id: "060103", name: "Chetilla", provinceId: "0601" },
{ id: "060104", name: "Cospan", provinceId: "0601" },
{ id: "060105", name: "Encañada", provinceId: "0601" },
{ id: "060106", name: "Jesús", provinceId: "0601" },
{ id: "060107", name: "Llacanora", provinceId: "0601" },
{ id: "060108", name: "Los Baños del Inca", provinceId: "0601" },
{ id: "060109", name: "Magdalena", provinceId: "0601" },
{ id: "060110", name: "Matara", provinceId: "0601" },
{ id: "060111", name: "Namora", provinceId: "0601" },
{ id: "060112", name: "San Juan", provinceId: "0601" },
// Cajamarca - Cajabamba (0602)
{ id: "060201", name: "Cajabamba", provinceId: "0602" },
{ id: "060202", name: "Cachachi", provinceId: "0602" },
{ id: "060203", name: "Condebamba", provinceId: "0602" },
{ id: "060204", name: "Sitacocha", provinceId: "0602" },
// Cajamarca - Celendín (0603)
{ id: "060301", name: "Celendín", provinceId: "0603" },
{ id: "060302", name: "Chumuch", provinceId: "0603" },
{ id: "060303", name: "Cortegana", provinceId: "0603" },
{ id: "060304", name: "Huasmin", provinceId: "0603" },
{ id: "060305", name: "Jorge Chávez", provinceId: "0603" },
{ id: "060306", name: "José Gálvez", provinceId: "0603" },
{ id: "060307", name: "Miguel Iglesias", provinceId: "0603" },
{ id: "060308", name: "Oxamarca", provinceId: "0603" },
{ id: "060309", name: "Sorochuco", provinceId: "0603" },
{ id: "060310", name: "Sucre", provinceId: "0603" },
{ id: "060311", name: "Utco", provinceId: "0603" },
{ id: "060312", name: "La Libertad de Pallan", provinceId: "0603" },
// Cajamarca - Chota (0604)
{ id: "060401", name: "Chota", provinceId: "0604" },
{ id: "060402", name: "Anguia", provinceId: "0604" },
{ id: "060403", name: "Chadín", provinceId: "0604" },
{ id: "060404", name: "Chiguirip", provinceId: "0604" },
{ id: "060405", name: "Chimbán", provinceId: "0604" },
{ id: "060406", name: "Choropampa", provinceId: "0604" },
{ id: "060407", name: "Cochabamba", provinceId: "0604" },
{ id: "060408", name: "Conchan", provinceId: "0604" },
{ id: "060409", name: "Huambos", provinceId: "0604" },
{ id: "060410", name: "Lajas", provinceId: "0604" },
{ id: "060411", name: "Llama", provinceId: "0604" },
{ id: "060412", name: "Miracosta", provinceId: "0604" },
{ id: "060413", name: "Paccha", provinceId: "0604" },
{ id: "060414", name: "Pion", provinceId: "0604" },
{ id: "060415", name: "Querocoto", provinceId: "0604" },
{ id: "060416", name: "San Juan de Licupis", provinceId: "0604" },
{ id: "060417", name: "Tacabamba", provinceId: "0604" },
{ id: "060418", name: "Tocmoche", provinceId: "0604" },
{ id: "060419", name: "La Ramada", provinceId: "0604" },
// Cajamarca - Contumazá (0605)
{ id: "060501", name: "Contumaza", provinceId: "0605" },
{ id: "060502", name: "Chilete", provinceId: "0605" },
{ id: "060503", name: "Cupisnique", provinceId: "0605" },
{ id: "060504", name: "Guzmango", provinceId: "0605" },
{ id: "060505", name: "San Benito", provinceId: "0605" },
{ id: "060506", name: "Santa Cruz de Toled", provinceId: "0605" },
{ id: "060507", name: "Tantarica", provinceId: "0605" },
{ id: "060508", name: "Yonan", provinceId: "0605" },
// Cajamarca - Cutervo (0606)
{ id: "060601", name: "Cutervo", provinceId: "0606" },
{ id: "060602", name: "Callayuc", provinceId: "0606" },
{ id: "060603", name: "Choros", provinceId: "0606" },
{ id: "060604", name: "Cujillo", provinceId: "0606" },
{ id: "060605", name: "La Capilla", provinceId: "0606" },
{ id: "060606", name: "La Ramada", provinceId: "0606" },
{ id: "060607", name: "Pimpingos", provinceId: "0606" },
{ id: "060608", name: "Querocotillo", provinceId: "0606" },
{ id: "060609", name: "San Andrés de Cutervo", provinceId: "0606" },
{ id: "060610", name: "San Juan de Cutervo", provinceId: "0606" },
{ id: "060611", name: "San Luis de Lucma", provinceId: "0606" },
{ id: "060612", name: "Santa Cruz", provinceId: "0606" },
{ id: "060613", name: "Santo Tomás", provinceId: "0606" },
{ id: "060614", name: "Socota", provinceId: "0606" },
{ id: "060615", name: "Toribio Casanova", provinceId: "0606" },
// Cajamarca - Hualgayoc (0607)
{ id: "060701", name: "Bambamarca", provinceId: "0607" },
{ id: "060702", name: "Chugur", provinceId: "0607" },
{ id: "060703", name: "Hualgayoc", provinceId: "0607" },
// Cajamarca - Jaén (0608)
{ id: "060801", name: "Jaén", provinceId: "0608" },
{ id: "060802", name: "Bellavista", provinceId: "0608" },
{ id: "060803", name: "Chontali", provinceId: "0608" },
{ id: "060804", name: "Colasay", provinceId: "0608" },
{ id: "060805", name: "Huabal", provinceId: "0608" },
{ id: "060806", name: "Las Pirias", provinceId: "0608" },
{ id: "060807", name: "Pomahuaca", provinceId: "0608" },
{ id: "060808", name: "Pucará", provinceId: "0608" },
{ id: "060809", name: "Sallique", provinceId: "0608" },
{ id: "060810", name: "San Felipe", provinceId: "0608" },
{ id: "060811", name: "San José del Alto", provinceId: "0608" },
{ id: "060812", name: "Santa Rosa", provinceId: "0608" },
// Cajamarca - San Ignacio (0609)
{ id: "060901", name: "San Ignacio", provinceId: "0609" },
{ id: "060902", name: "Chirinos", provinceId: "0609" },
{ id: "060903", name: "Huarango", provinceId: "0609" },
{ id: "060904", name: "La Coipa", provinceId: "0609" },
{ id: "060905", name: "Namballe", provinceId: "0609" },
{ id: "060906", name: "San José de Lourdes", provinceId: "0609" },
{ id: "060907", name: "Tabaconas", provinceId: "0609" },
// Cajamarca - San Marcos (0610)
{ id: "061001", name: "San Marcos", provinceId: "0610" },
{ id: "061002", name: "Chanchan", provinceId: "0610" },
{ id: "061003", name: "Eduardo Villanueva", provinceId: "0610" },
{ id: "061004", name: "Gregorio del Pilar", provinceId: "0610" },
{ id: "061005", name: "Ichocan", provinceId: "0610" },
{ id: "061006", name: "José Manuel Quiroz", provinceId: "0610" },
{ id: "061007", name: "José Sabogal", provinceId: "0610" },
// Cajamarca - San Miguel (0611)
{ id: "061101", name: "San Miguel", provinceId: "0611" },
{ id: "061102", name: "Bolívar", provinceId: "0611" },
{ id: "061103", name: "Calquis", provinceId: "0611" },
{ id: "061104", name: "Catilluc", provinceId: "0611" },
{ id: "061105", name: "El Prado", provinceId: "0611" },
{ id: "061106", name: "La Florida", provinceId: "0611" },
{ id: "061107", name: "Llapa", provinceId: "0611" },
{ id: "061108", name: "Nanchoc", provinceId: "0611" },
{ id: "061109", name: "Niepos", provinceId: "0611" },
{ id: "061110", name: "San Gregorio", provinceId: "0611" },
{ id: "061111", name: "San Silvestre de Cochan", provinceId: "0611" },
{ id: "061112", name: "Tongod", provinceId: "0611" },
{ id: "061113", name: "Unión Agua Blanca", provinceId: "0611" },
// Cajamarca - San Pablo (0612)
{ id: "061201", name: "San Pablo", provinceId: "0612" },
{ id: "061202", name: "San Bernardino", provinceId: "0612" },
{ id: "061203", name: "San Luis", provinceId: "0612" },
{ id: "061204", name: "Tumbaden", provinceId: "0612" },
// Cajamarca - Santa Cruz (0613)
{ id: "061301", name: "Santa Cruz", provinceId: "0613" },
{ id: "061302", name: "Andabamba", provinceId: "0613" },
{ id: "061303", name: "Catache", provinceId: "0613" },
{ id: "061304", name: "Chancaybaños", provinceId: "0613" },
{ id: "061305", name: "La Esperanza", provinceId: "0613" },
{ id: "061306", name: "Ninabamba", provinceId: "0613" },
{ id: "061307", name: "Pulan", provinceId: "0613" },
{ id: "061308", name: "Saucepampa", provinceId: "0613" },
{ id: "061309", name: "Sexmache", provinceId: "0613" },
{ id: "061310", name: "Uticyacu", provinceId: "0613" },
{ id: "061311", name: "Yauyucan", provinceId: "0613" },
// Callao - Callao (0701)
{ id: "070101", name: "Callao", provinceId: "0701" },
{ id: "070102", name: "Bellavista", provinceId: "0701" },
{ id: "070103", name: "Carmen de la Legua Reynoso", provinceId: "0701" },
{ id: "070104", name: "La Perla", provinceId: "0701" },
{ id: "070105", name: "La Punta", provinceId: "0701" },
{ id: "070106", name: "Ventanilla", provinceId: "0701" },
{ id: "070107", name: "Mi Perú", provinceId: "0701" },
// Cusco - Cuzco (0801)
{ id: "080101", name: "Cuzco", provinceId: "0801" },
{ id: "080102", name: "Ccorca", provinceId: "0801" },
{ id: "080103", name: "Poroy", provinceId: "0801" },
{ id: "080104", name: "San Jerónimo", provinceId: "0801" },
{ id: "080105", name: "San Sebastian", provinceId: "0801" },
{ id: "080106", name: "Santiago", provinceId: "0801" },
{ id: "080107", name: "Saylla", provinceId: "0801" },
{ id: "080108", name: "Wanchaq", provinceId: "0801" },
// Cusco - Acomayo (0802)
{ id: "080201", name: "Acomayo", provinceId: "0802" },
{ id: "080202", name: "Acopia", provinceId: "0802" },
{ id: "080203", name: "Acos", provinceId: "0802" },
{ id: "080204", name: "Mosoc Llacta", provinceId: "0802" },
{ id: "080205", name: "Pomacancha", provinceId: "0802" },
{ id: "080206", name: "Rondocan", provinceId: "0802" },
{ id: "080207", name: "Sangarara", provinceId: "0802" },
// Cusco - Anta (0803)
{ id: "080301", name: "Anta", provinceId: "0803" },
{ id: "080302", name: "Ancahuasi", provinceId: "0803" },
{ id: "080303", name: "Cachimayo", provinceId: "0803" },
{ id: "080304", name: "Chinchaypujio", provinceId: "0803" },
{ id: "080305", name: "Huarocondo", provinceId: "0803" },
{ id: "080306", name: "Limatambo", provinceId: "0803" },
{ id: "080307", name: "Mollepata", provinceId: "0803" },
{ id: "080308", name: "Pucyura", provinceId: "0803" },
{ id: "080309", name: "Zurite", provinceId: "0803" },
// Cusco - Calca (0804)
{ id: "080401", name: "Calca", provinceId: "0804" },
{ id: "080402", name: "Coya", provinceId: "0804" },
{ id: "080403", name: "Lamay", provinceId: "0804" },
{ id: "080404", name: "Lares", provinceId: "0804" },
{ id: "080405", name: "Pisac", provinceId: "0804" },
{ id: "080406", name: "San Salvador", provinceId: "0804" },
{ id: "080407", name: "Taray", provinceId: "0804" },
{ id: "080408", name: "Yanatile", provinceId: "0804" },
// Cusco - Canas (0805)
{ id: "080501", name: "Yanaoca", provinceId: "0805" },
{ id: "080502", name: "Checca", provinceId: "0805" },
{ id: "080503", name: "Kunturkanki", provinceId: "0805" },
{ id: "080504", name: "Langui", provinceId: "0805" },
{ id: "080505", name: "Layo", provinceId: "0805" },
{ id: "080506", name: "Pampamarca", provinceId: "0805" },
{ id: "080507", name: "Quehue", provinceId: "0805" },
{ id: "080508", name: "Tupac Amaru", provinceId: "0805" },
// Cusco - Canchis (0806)
{ id: "080601", name: "Sicuani", provinceId: "0806" },
{ id: "080602", name: "Checacupe", provinceId: "0806" },
{ id: "080603", name: "Combapata", provinceId: "0806" },
{ id: "080604", name: "Marangani", provinceId: "0806" },
{ id: "080605", name: "Pitumarca", provinceId: "0806" },
{ id: "080606", name: "San Pablo", provinceId: "0806" },
{ id: "080607", name: "San Pedro", provinceId: "0806" },
{ id: "080608", name: "Tinta", provinceId: "0806" },
// Cusco - Chumbivilcas (0807)
{ id: "080701", name: "Santo Tomás", provinceId: "0807" },
{ id: "080702", name: "Capacmarca", provinceId: "0807" },
{ id: "080703", name: "Chamaca", provinceId: "0807" },
{ id: "080704", name: "Colquemarca", provinceId: "0807" },
{ id: "080705", name: "Livitaca", provinceId: "0807" },
{ id: "080706", name: "Llusco", provinceId: "0807" },
{ id: "080707", name: "Quiñota", provinceId: "0807" },
{ id: "080708", name: "Velille", provinceId: "0807" },
// Cusco - Espinar (0808)
{ id: "080801", name: "Espinar", provinceId: "0808" },
{ id: "080802", name: "Condoroma", provinceId: "0808" },
{ id: "080803", name: "Coporaque", provinceId: "0808" },
{ id: "080804", name: "Ocoruro", provinceId: "0808" },
{ id: "080805", name: "Pallpata", provinceId: "0808" },
{ id: "080806", name: "Pichigua", provinceId: "0808" },
{ id: "080807", name: "Suyckutambo", provinceId: "0808" },
{ id: "080808", name: "Alto Pichigua", provinceId: "0808" },
// Cusco - La Convención (0809)
{ id: "080901", name: "Santa Ana", provinceId: "0809" },
{ id: "080902", name: "Echarate", provinceId: "0809" },
{ id: "080903", name: "Huayopata", provinceId: "0809" },
{ id: "080904", name: "Maranura", provinceId: "0809" },
{ id: "080905", name: "Ocobamba", provinceId: "0809" },
{ id: "080906", name: "Quellouno", provinceId: "0809" },
{ id: "080907", name: "Kimbiri", provinceId: "0809" },
{ id: "080908", name: "Santa Teresa", provinceId: "0809" },
{ id: "080909", name: "Vilcabamba", provinceId: "0809" },
{ id: "080910", name: "Pichari", provinceId: "0809" },
{ id: "080911", name: "Inkawasi", provinceId: "0809" },
{ id: "080912", name: "Villa Virgin", provinceId: "0809" },
{ id: "080913", name: "Villa Kintiarina", provinceId: "0809" },
{ id: "080914", name: "Megantoni", provinceId: "0809" },
// Cusco - Paruro (0810)
{ id: "081001", name: "Paruro", provinceId: "0810" },
{ id: "081002", name: "Accha", provinceId: "0810" },
{ id: "081003", name: "Ccapi", provinceId: "0810" },
{ id: "081004", name: "Colcha", provinceId: "0810" },
{ id: "081005", name: "Huanoquite", provinceId: "0810" },
{ id: "081006", name: "Omacha", provinceId: "0810" },
{ id: "081007", name: "Paccaritambo", provinceId: "0810" },
{ id: "081008", name: "Pillpinto", provinceId: "0810" },
{ id: "081009", name: "Yaurisque", provinceId: "0810" },
// Cusco - Paucartambo (0811)
{ id: "081101", name: "Paucartambo", provinceId: "0811" },
{ id: "081102", name: "Caicay", provinceId: "0811" },
{ id: "081103", name: "Challabamba", provinceId: "0811" },
{ id: "081104", name: "Colquepata", provinceId: "0811" },
{ id: "081105", name: "Huancarani", provinceId: "0811" },
{ id: "081106", name: "Kosñipata", provinceId: "0811" },
// Cusco - Quispicanchi (0812)
{ id: "081201", name: "Urcos", provinceId: "0812" },
{ id: "081202", name: "Andahuaylillas", provinceId: "0812" },
{ id: "081203", name: "Camanti", provinceId: "0812" },
{ id: "081204", name: "Ccarhuayo", provinceId: "0812" },
{ id: "081205", name: "Ccatca", provinceId: "0812" },
{ id: "081206", name: "Cusipata", provinceId: "0812" },
{ id: "081207", name: "Huaro", provinceId: "0812" },
{ id: "081208", name: "Lucre", provinceId: "0812" },
{ id: "081209", name: "Marcapata", provinceId: "0812" },
{ id: "081210", name: "Ocongate", provinceId: "0812" },
{ id: "081211", name: "Oropesa", provinceId: "0812" },
{ id: "081212", name: "Quiquijana", provinceId: "0812" },
// Cusco - Urubamba (0813)
{ id: "081301", name: "Urubamba", provinceId: "0813" },
{ id: "081302", name: "Chinchero", provinceId: "0813" },
{ id: "081303", name: "Huayllabamba", provinceId: "0813" },
{ id: "081304", name: "Machupicchu", provinceId: "0813" },
{ id: "081305", name: "Maras", provinceId: "0813" },
{ id: "081306", name: "Ollantaytambo", provinceId: "0813" },
{ id: "081307", name: "Yucay", provinceId: "0813" },
// Huancavelica - Huancavelica (0901)
{ id: "090101", name: "Huancavelica", provinceId: "0901" },
{ id: "090102", name: "Acobambilla", provinceId: "0901" },
{ id: "090103", name: "Acoria", provinceId: "0901" },
{ id: "090104", name: "Conayca", provinceId: "0901" },
{ id: "090105", name: "Cuenca", provinceId: "0901" },
{ id: "090106", name: "Huachocolpa", provinceId: "0901" },
{ id: "090107", name: "Huayllahuara", provinceId: "0901" },
{ id: "090108", name: "Laria", provinceId: "0901" },
{ id: "090109", name: "Manta", provinceId: "0901" },
{ id: "090110", name: "Moya", provinceId: "0901" },
{ id: "090111", name: "Nuevo Occoro", provinceId: "0901" },
{ id: "090112", name: "Palca", provinceId: "0901" },
{ id: "090113", name: "Pilchaca", provinceId: "0901" },
{ id: "090114", name: "Vilca", provinceId: "0901" },
{ id: "090115", name: "Yauli", provinceId: "0901" },
{ id: "090116", name: "Ascensión", provinceId: "0901" },
{ id: "090117", name: "Huando", provinceId: "0901" },
// Huancavelica - Acobamba (0902)
{ id: "090201", name: "Acobamba", provinceId: "0902" },
{ id: "090202", name: "Andabamba", provinceId: "0902" },
{ id: "090203", name: "Anta", provinceId: "0902" },
{ id: "090204", name: "Caja", provinceId: "0902" },
{ id: "090205", name: "Marcas", provinceId: "0902" },
{ id: "090206", name: "Paucara", provinceId: "0902" },
{ id: "090207", name: "Pomacocha", provinceId: "0902" },
{ id: "090208", name: "Rosario", provinceId: "0902" },
// Huancavelica - Angaraes (0903)
{ id: "090301", name: "Lircay", provinceId: "0903" },
{ id: "090302", name: "Anchonga", provinceId: "0903" },
{ id: "090303", name: "Callanmarca", provinceId: "0903" },
{ id: "090304", name: "Ccochaccasa", provinceId: "0903" },
{ id: "090305", name: "Chinchihuasi", provinceId: "0903" },
{ id: "090306", name: "Congalla", provinceId: "0903" },
{ id: "090307", name: "Huanca-Huanca", provinceId: "0903" },
{ id: "090308", name: "Huayllay Grande", provinceId: "0903" },
{ id: "090309", name: "Julcamarca", provinceId: "0903" },
{ id: "090310", name: "San Antonio de Antaparco", provinceId: "0903" },
{ id: "090311", name: "Santo Domingo de Capillas", provinceId: "0903" },
{ id: "090312", name: "Secclla", provinceId: "0903" },
// Huancavelica - Castrovirreyna (0904)
{ id: "090401", name: "Castrovirreyna", provinceId: "0904" },
{ id: "090402", name: "Arma", provinceId: "0904" },
{ id: "090403", name: "Aurahua", provinceId: "0904" },
{ id: "090404", name: "Capillas", provinceId: "0904" },
{ id: "090405", name: "Chupamarca", provinceId: "0904" },
{ id: "090406", name: "Cocas", provinceId: "0904" },
{ id: "090407", name: "Huachos", provinceId: "0904" },
{ id: "090408", name: "Huamatambo", provinceId: "0904" },
{ id: "090409", name: "Mollepampa", provinceId: "0904" },
{ id: "090410", name: "San Juan", provinceId: "0904" },
{ id: "090411", name: "Santa Ana", provinceId: "0904" },
{ id: "090412", name: "Tantara", provinceId: "0904" },
{ id: "090413", name: "Ticrapo", provinceId: "0904" },
// Huancavelica - Churcampa (0905)
{ id: "090501", name: "Churcampa", provinceId: "0905" },
{ id: "090502", name: "Anco", provinceId: "0905" },
{ id: "090503", name: "Chinchihuasi", provinceId: "0905" },
{ id: "090504", name: "Cosme", provinceId: "0905" },
{ id: "090505", name: "El Carmen", provinceId: "0905" },
{ id: "090506", name: "La Esmeralda", provinceId: "0905" },
{ id: "090507", name: "Locroja", provinceId: "0905" },
{ id: "090508", name: "Pachamarca", provinceId: "0905" },
{ id: "090509", name: "Paucarbamba", provinceId: "0905" },
{ id: "090510", name: "San Miguel de Mayocc", provinceId: "0905" },
{ id: "090511", name: "San Pedro de Coris", provinceId: "0905" },
// Huancavelica - Huaytará (0906)
{ id: "090601", name: "Huaytara", provinceId: "0906" },
{ id: "090602", name: "Ayavi", provinceId: "0906" },
{ id: "090603", name: "Córdova", provinceId: "0906" },
{ id: "090604", name: "Huayacundo Arma", provinceId: "0906" },
{ id: "090605", name: "Laramarca", provinceId: "0906" },
{ id: "090606", name: "Ocoyo", provinceId: "0906" },
{ id: "090607", name: "Pilpichaca", provinceId: "0906" },
{ id: "090608", name: "Querco", provinceId: "0906" },
{ id: "090609", name: "Quito-Arma", provinceId: "0906" },
{ id: "090610", name: "San Antonio de Cusicancha", provinceId: "0906" },
{ id: "090611", name: "San Francisco de Sangayaico", provinceId: "0906" },
{ id: "090612", name: "San Isidro", provinceId: "0906" },
{ id: "090613", name: "Santiago de Chocorvos", provinceId: "0906" },
{ id: "090614", name: "Santiago de Quirahuara", provinceId: "0906" },
{ id: "090615", name: "Santo Domingo de Capillas", provinceId: "0906" },
{ id: "090616", name: "Tambo", provinceId: "0906" },
// Huancavelica - Tayacaja (0907)
{ id: "090701", name: "Pampas", provinceId: "0907" },
{ id: "090702", name: "Acostambo", provinceId: "0907" },
{ id: "090703", name: "Acraquia", provinceId: "0907" },
{ id: "090704", name: "Ahuaycha", provinceId: "0907" },
{ id: "090705", name: "Colcabamba", provinceId: "0907" },
{ id: "090706", name: "Daniel Hernández", provinceId: "0907" },
{ id: "090707", name: "Huachocolpa", provinceId: "0907" },
{ id: "090709", name: "Huando", provinceId: "0907" },
{ id: "090710", name: "Huaron", provinceId: "0907" },
{ id: "090711", name: "Huayllay Grande", provinceId: "0907" },
{ id: "090712", name: "Julcamarca", provinceId: "0907" },
{ id: "090713", name: "Mantacra", provinceId: "0907" },
{ id: "090714", name: "Moya", provinceId: "0907" },
{ id: "090715", name: "Nuevo Occoro", provinceId: "0907" },
{ id: "090716", name: "Palca", provinceId: "0907" },
{ id: "090717", name: "Pilchaca", provinceId: "0907" },
{ id: "090718", name: "Vilca", provinceId: "0907" },
{ id: "090719", name: "Yauli", provinceId: "0907" },
{ id: "090720", name: "Ascensión", provinceId: "0907" },
{ id: "090721", name: "Pazos", provinceId: "0907" },
{ id: "090722", name: "Quishuar", provinceId: "0907" },
{ id: "090723", name: "Salcabamba", provinceId: "0907" },
{ id: "090724", name: "Salcahuasi", provinceId: "0907" },
{ id: "090725", name: "San Marcos de Rocchac", provinceId: "0907" },
{ id: "090726", name: "Surcubamba", provinceId: "0907" },
{ id: "090727", name: "Tintay Puncu", provinceId: "0907" },
{ id: "090728", name: "Quichuas", provinceId: "0907" },
{ id: "090729", name: "Andaymarca", provinceId: "0907" },
{ id: "090730", name: "Roble", provinceId: "0907" },
{ id: "090731", name: "Pichos", provinceId: "0907" },
{ id: "090732", name: "Santiago de Tucuma", provinceId: "0907" },
// Huánuco - Huánuco (1001)
{ id: "100101", name: "Huánuco", provinceId: "1001" },
{ id: "100102", name: "Amarilis", provinceId: "1001" },
{ id: "100103", name: "Chinchao", provinceId: "1001" },
{ id: "100104", name: "Churubamba", provinceId: "1001" },
{ id: "100105", name: "Margos", provinceId: "1001" },
{ id: "100106", name: "Quisquiz (Quisquis)", provinceId: "1001" },
{ id: "100107", name: "San Francisco de Cayran", provinceId: "1001" },
{ id: "100108", name: "San Pedro de Chaulan", provinceId: "1001" },
{ id: "100109", name: "Santa María del Valle", provinceId: "1001" },
{ id: "100110", name: "Yarumayo", provinceId: "1001" },
{ id: "100111", name: "Pillco Marca", provinceId: "1001" },
{ id: "100112", name: "Yacus", provinceId: "1001" },
{ id: "100113", name: "San Pablo de Pillao", provinceId: "1001" },
// Huánuco - Ambo (1002)
{ id: "100201", name: "Ambo", provinceId: "1002" },
{ id: "100202", name: "Cayna", provinceId: "1002" },
{ id: "100203", name: "Colpas", provinceId: "1002" },
{ id: "100204", name: "Conchamarca", provinceId: "1002" },
{ id: "100205", name: "Huacar", provinceId: "1002" },
{ id: "100206", name: "San Francisco", provinceId: "1002" },
{ id: "100207", name: "San Rafael", provinceId: "1002" },
{ id: "100208", name: "Tomay Kichwa", provinceId: "1002" },
// Huánuco - Dos de Mayo (1003)
{ id: "100301", name: "La Unión", provinceId: "1003" },
{ id: "100307", name: "Chuquis", provinceId: "1003" },
{ id: "100311", name: "Marías", provinceId: "1003" },
{ id: "100313", name: "Pachas", provinceId: "1003" },
{ id: "100316", name: "Quivilla", provinceId: "1003" },
{ id: "100317", name: "Ripan", provinceId: "1003" },
{ id: "100321", name: "Shunqui", provinceId: "1003" },
{ id: "100322", name: "Sillapata", provinceId: "1003" },
{ id: "100323", name: "Yanas", provinceId: "1003" },
// Huánuco - Huacaybamba (1004)
{ id: "100401", name: "Huacaybamba", provinceId: "1004" },
{ id: "100402", name: "Canchabamba", provinceId: "1004" },
{ id: "100403", name: "Cochabamba", provinceId: "1004" },
{ id: "100404", name: "Pinra", provinceId: "1004" },
// Huánuco - Huamalíes (1005)
{ id: "100501", name: "Llata", provinceId: "1005" },
{ id: "100502", name: "Arancay", provinceId: "1005" },
{ id: "100503", name: "Chavín de Pariarca", provinceId: "1005" },
{ id: "100504", name: "Jacas Grande", provinceId: "1005" },
{ id: "100505", name: "Jircan", provinceId: "1005" },
{ id: "100506", name: "Miraflores", provinceId: "1005" },
{ id: "100507", name: "Monzón", provinceId: "1005" },
{ id: "100508", name: "Punchao", provinceId: "1005" },
{ id: "100509", name: "Puños", provinceId: "1005" },
{ id: "100510", name: "Singa", provinceId: "1005" },
{ id: "100511", name: "Tantamayo", provinceId: "1005" },
// Huánuco - Leoncio Prado (1006)
{ id: "100601", name: "Rupa-Rupa", provinceId: "1006" },
{ id: "100602", name: "Daniel Alomía Robles", provinceId: "1006" },
{ id: "100603", name: "Hermílio Valdizán", provinceId: "1006" },
{ id: "100604", name: "José Crespo y Castillo", provinceId: "1006" },
{ id: "100605", name: "Luyando", provinceId: "1006" },
{ id: "100606", name: "Mariano Damaso Beraun", provinceId: "1006" },
{ id: "100607", name: "Pucayacu", provinceId: "1006" },
{ id: "100608", name: "Pueblo Nuevo", provinceId: "1006" },
{ id: "100609", name: "Santo Domingo de Anda", provinceId: "1006" },
// Huánuco - Marañón (1007)
{ id: "100701", name: "Huacrachuco", provinceId: "1007" },
{ id: "100702", name: "Cholon", provinceId: "1007" },
{ id: "100703", name: "San Buenaventura", provinceId: "1007" },
{ id: "100704", name: "La Morada", provinceId: "1007" },
{ id: "100705", name: "Santa Rosa de Alto Yanajanca", provinceId: "1007" },
// Huánuco - Pachitea (1008)
{ id: "100801", name: "Panao", provinceId: "1008" },
{ id: "100802", name: "Chaglla", provinceId: "1008" },
{ id: "100803", name: "Molino", provinceId: "1008" },
{ id: "100804", name: "Umari", provinceId: "1008" },
// Huánuco - Puerto Inca (1009)
{ id: "100901", name: "Puerto Inca", provinceId: "1009" },
{ id: "100902", name: "Codo del Pozuzo", provinceId: "1009" },
{ id: "100903", name: "Honoria", provinceId: "1009" },
{ id: "100904", name: "Tournavista", provinceId: "1009" },
{ id: "100905", name: "Yuyapichis", provinceId: "1009" },
// Huánuco - Lauricocha (1010)
{ id: "101001", name: "Jesús", provinceId: "1010" },
{ id: "101002", name: "Baños", provinceId: "1010" },
{ id: "101003", name: "Jivia", provinceId: "1010" },
{ id: "101004", name: "Queropalca", provinceId: "1010" },
{ id: "101005", name: "Rondos", provinceId: "1010" },
{ id: "101006", name: "San Francisco de Asís", provinceId: "1010" },
{ id: "101007", name: "San Miguel de Cauri", provinceId: "1010" },
// Huánuco - Yarowilca (1011)
{ id: "101101", name: "Chavinillo", provinceId: "1011" },
{ id: "101102", name: "Cahuac", provinceId: "1011" },
{ id: "101103", name: "Chacabamba", provinceId: "1011" },
{ id: "101104", name: "Aparicio Pomares", provinceId: "1011" },
{ id: "101105", name: "Jacas Chico", provinceId: "1011" },
{ id: "101106", name: "Obas", provinceId: "1011" },
{ id: "101107", name: "Pampamarca", provinceId: "1011" },
{ id: "101108", name: "Choras", provinceId: "1011" },
// Ica - Ica (1101)
{ id: "110101", name: "Ica", provinceId: "1101" },
{ id: "110102", name: "La Tinguiña", provinceId: "1101" },
{ id: "110103", name: "Los Aquijes", provinceId: "1101" },
{ id: "110104", name: "Ocucaje", provinceId: "1101" },
{ id: "110105", name: "Pachacutec", provinceId: "1101" },
{ id: "110106", name: "Parcona", provinceId: "1101" },
{ id: "110107", name: "Pueblo Nuevo", provinceId: "1101" },
{ id: "110108", name: "Salas", provinceId: "1101" },
{ id: "110109", name: "San José de Los Molinos", provinceId: "1101" },
{ id: "110110", name: "San Juan Bautista", provinceId: "1101" },
{ id: "110111", name: "Santiago", provinceId: "1101" },
{ id: "110112", name: "Subtanjalla", provinceId: "1101" },
{ id: "110113", name: "Tate", provinceId: "1101" },
{ id: "110114", name: "Yauca del Rosario", provinceId: "1101" },
// Ica - Chincha (1102)
{ id: "110201", name: "Chincha Alta", provinceId: "1102" },
{ id: "110202", name: "Alto Laran", provinceId: "1102" },
{ id: "110203", name: "Chavin", provinceId: "1102" },
{ id: "110204", name: "Chincha Baja", provinceId: "1102" },
{ id: "110205", name: "El Carmen", provinceId: "1102" },
{ id: "110206", name: "Grocio Prado", provinceId: "1102" },
{ id: "110207", name: "Pueblo Nuevo", provinceId: "1102" },
{ id: "110208", name: "San Juan de Yánac", provinceId: "1102" },
{ id: "110209", name: "San Pedro de Huacarpana", provinceId: "1102" },
{ id: "110210", name: "Sunampe", provinceId: "1102" },
{ id: "110211", name: "Tambo de Mora", provinceId: "1102" },
// Ica - Nazca (1103)
{ id: "110301", name: "Nazca", provinceId: "1103" },
{ id: "110302", name: "Changuillo", provinceId: "1103" },
{ id: "110303", name: "El Ingenio", provinceId: "1103" },
{ id: "110304", name: "Marcona", provinceId: "1103" },
{ id: "110305", name: "Vista Alegre", provinceId: "1103" },
// Ica - Palpa (1104)
{ id: "110401", name: "Palpa", provinceId: "1104" },
{ id: "110402", name: "Llipata", provinceId: "1104" },
{ id: "110403", name: "Río Grande", provinceId: "1104" },
{ id: "110404", name: "Santa Cruz", provinceId: "1104" },
{ id: "110405", name: "Tibillo", provinceId: "1104" },
// Ica - Pisco (1105)
{ id: "110501", name: "Pisco", provinceId: "1105" },
{ id: "110502", name: "Huancano", provinceId: "1105" },
{ id: "110503", name: "Humay", provinceId: "1105" },
{ id: "110504", name: "Independencia", provinceId: "1105" },
{ id: "110505", name: "Paracas", provinceId: "1105" },
{ id: "110506", name: "San Andrés", provinceId: "1105" },
{ id: "110507", name: "San Clemente", provinceId: "1105" },
{ id: "110508", name: "Tupac Amaru Inca", provinceId: "1105" },
// Junín - Chanchamayo (1201)
{ id: "120101", name: "Chanchamayo", provinceId: "1201" },
{ id: "120102", name: "Perene", provinceId: "1201" },
{ id: "120103", name: "Pichanaqui", provinceId: "1201" },
{ id: "120104", name: "San Luis de Shuaro", provinceId: "1201" },
{ id: "120105", name: "San Ramón", provinceId: "1201" },
{ id: "120106", name: "Vitoc", provinceId: "1201" },
// Junín - Chupaca (1202)
{ id: "120201", name: "Chupaca", provinceId: "1202" },
{ id: "120202", name: "Ahuac", provinceId: "1202" },
{ id: "120203", name: "Chongos Bajo", provinceId: "1202" },
{ id: "120204", name: "Huachac", provinceId: "1202" },
{ id: "120205", name: "Huamancaca Chico", provinceId: "1202" },
{ id: "120206", name: "San Juan de Iscos", provinceId: "1202" },
{ id: "120207", name: "San Juan de Yscos", provinceId: "1202" },
{ id: "120208", name: "Tres de Diciembre", provinceId: "1202" },
{ id: "120209", name: "Yanacancha", provinceId: "1202" },
// Junín - Concepción (1203)
{ id: "120301", name: "Concepción", provinceId: "1203" },
{ id: "120302", name: "Aco", provinceId: "1203" },
{ id: "120303", name: "Andamarca", provinceId: "1203" },
{ id: "120304", name: "Chambara", provinceId: "1203" },
{ id: "120305", name: "Cochas", provinceId: "1203" },
{ id: "120306", name: "Comas", provinceId: "1203" },
{ id: "120307", name: "Heroínas Toledo", provinceId: "1203" },
{ id: "120308", name: "Manzanares", provinceId: "1203" },
{ id: "120309", name: "Mariscal Castilla", provinceId: "1203" },
{ id: "120310", name: "Matahuasi", provinceId: "1203" },
{ id: "120311", name: "Mito", provinceId: "1203" },
{ id: "120312", name: "Nueve de Julio", provinceId: "1203" },
{ id: "120313", name: "Orcotuna", provinceId: "1203" },
{ id: "120314", name: "San José de Quero", provinceId: "1203" },
{ id: "120315", name: "Santa Rosa de Ocopa", provinceId: "1203" },
// Junín - Huancayo (1204)
{ id: "120401", name: "Huancayo", provinceId: "1204" },
{ id: "120404", name: "Carhuacallanga", provinceId: "1204" },
{ id: "120405", name: "Chacapampa", provinceId: "1204" },
{ id: "120406", name: "Chicche", provinceId: "1204" },
{ id: "120407", name: "Chilca", provinceId: "1204" },
{ id: "120408", name: "Chongos Alto", provinceId: "1204" },
{ id: "120411", name: "Chupuro", provinceId: "1204" },
{ id: "120412", name: "Colca", provinceId: "1204" },
{ id: "120413", name: "Cullhuas", provinceId: "1204" },
{ id: "120414", name: "El Tambo", provinceId: "1204" },
{ id: "120416", name: "Huacrapuquio", provinceId: "1204" },
{ id: "120417", name: "Hualhuas", provinceId: "1204" },
{ id: "120419", name: "Huancan", provinceId: "1204" },
{ id: "120420", name: "Huasicancha", provinceId: "1204" },
{ id: "120421", name: "Huayucachi", provinceId: "1204" },
{ id: "120422", name: "Ingenio", provinceId: "1204" },
{ id: "120423", name: "Pariahuanca", provinceId: "1204" },
{ id: "120424", name: "Pilcomayo", provinceId: "1204" },
{ id: "120425", name: "Pucara", provinceId: "1204" },
{ id: "120426", name: "Quichuay", provinceId: "1204" },
{ id: "120427", name: "Quilcas", provinceId: "1204" },
{ id: "120428", name: "San Agustín", provinceId: "1204" },
{ id: "120429", name: "San Jerónimo de Tunan", provinceId: "1204" },
{ id: "120431", name: "Saño", provinceId: "1204" },
{ id: "120432", name: "Sapallanga", provinceId: "1204" },
{ id: "120433", name: "Sicaya", provinceId: "1204" },
{ id: "120435", name: "Santo Domingo de Acobamba", provinceId: "1204" },
{ id: "120436", name: "Viques", provinceId: "1204" },
// Junín - Jauja (1205)
{ id: "120501", name: "Jauja", provinceId: "1205" },
{ id: "120502", name: "Acolla", provinceId: "1205" },
{ id: "120503", name: "Apata", provinceId: "1205" },
{ id: "120504", name: "Ataura", provinceId: "1205" },
{ id: "120505", name: "Canchayllo", provinceId: "1205" },
{ id: "120506", name: "Curicaca", provinceId: "1205" },
{ id: "120507", name: "El Mantaro", provinceId: "1205" },
{ id: "120508", name: "Huamalí", provinceId: "1205" },
{ id: "120509", name: "Huaripampa", provinceId: "1205" },
{ id: "120510", name: "Huertas", provinceId: "1205" },
{ id: "120511", name: "Janjaillo", provinceId: "1205" },
{ id: "120512", name: "Julcán", provinceId: "1205" },
{ id: "120513", name: "Leonor Ordóñez", provinceId: "1205" },
{ id: "120514", name: "Llocllapampa", provinceId: "1205" },
{ id: "120515", name: "Marco", provinceId: "1205" },
{ id: "120516", name: "Masma", provinceId: "1205" },
{ id: "120517", name: "Masma Chicche", provinceId: "1205" },
{ id: "120518", name: "Molinos", provinceId: "1205" },
{ id: "120519", name: "Monobamba", provinceId: "1205" },
{ id: "120520", name: "Muqui", provinceId: "1205" },
{ id: "120521", name: "Muquiyauyo", provinceId: "1205" },
{ id: "120522", name: "Paca", provinceId: "1205" },
{ id: "120523", name: "Paccha", provinceId: "1205" },
{ id: "120524", name: "Pancan", provinceId: "1205" },
{ id: "120525", name: "Parco", provinceId: "1205" },
{ id: "120526", name: "Pomacancha", provinceId: "1205" },
{ id: "120527", name: "Ricran", provinceId: "1205" },
{ id: "120528", name: "San Lorenzo", provinceId: "1205" },
{ id: "120529", name: "San Pedro de Chunan", provinceId: "1205" },
{ id: "120530", name: "Sausa", provinceId: "1205" },
{ id: "120531", name: "Sincos", provinceId: "1205" },
{ id: "120532", name: "Tunan Marca", provinceId: "1205" },
{ id: "120533", name: "Yauli", provinceId: "1205" },
{ id: "120534", name: "Yauyos", provinceId: "1205" },
// Junín - Junín (1206)
{ id: "120601", name: "Junin", provinceId: "1206" },
{ id: "120602", name: "Carhuamayo", provinceId: "1206" },
{ id: "120603", name: "Ondores", provinceId: "1206" },
{ id: "120604", name: "Ulcumayo", provinceId: "1206" },
// Junín - Satipo (1207)
{ id: "120701", name: "Satipo", provinceId: "1207" },
{ id: "120702", name: "Coviriali", provinceId: "1207" },
{ id: "120703", name: "Llaylla", provinceId: "1207" },
{ id: "120704", name: "Mazamari", provinceId: "1207" },
{ id: "120705", name: "Pampa Hermosa", provinceId: "1207" },
{ id: "120706", name: "Pangoa", provinceId: "1207" },
{ id: "120707", name: "Río Negro", provinceId: "1207" },
{ id: "120708", name: "Río Tambo", provinceId: "1207" },
{ id: "120709", name: "Vizcatan del Ene", provinceId: "1207" },
// Junín - Tarma (1208)
{ id: "120801", name: "Tarma", provinceId: "1208" },
{ id: "120802", name: "Acobamba", provinceId: "1208" },
{ id: "120803", name: "Huaricolca", provinceId: "1208" },
{ id: "120804", name: "Huasahuasi", provinceId: "1208" },
{ id: "120805", name: "La Unión", provinceId: "1208" },
{ id: "120806", name: "Palca", provinceId: "1208" },
{ id: "120807", name: "Palcamayo", provinceId: "1208" },
{ id: "120808", name: "San Pedro de Cajas", provinceId: "1208" },
{ id: "120809", name: "Tapo", provinceId: "1208" },
// Junín - Yauli (1209)
{ id: "120901", name: "La Oroya", provinceId: "1209" },
{ id: "120902", name: "Chacapalpa", provinceId: "1209" },
{ id: "120903", name: "Huay-Huay", provinceId: "1209" },
{ id: "120904", name: "Marcapomacocha", provinceId: "1209" },
{ id: "120905", name: "Morococha", provinceId: "1209" },
{ id: "120906", name: "Paccha", provinceId: "1209" },
{ id: "120907", name: "Santa Bárbara de Carhuacayan", provinceId: "1209" },
{ id: "120908", name: "Santa Rosa de Sacco", provinceId: "1209" },
{ id: "120909", name: "Suitucancha", provinceId: "1209" },
{ id: "120910", name: "Yauli", provinceId: "1209" },
// La Libertad - Trujillo (1301)
{ id: "130101", name: "Trujillo", provinceId: "1301" },
{ id: "130102", name: "El Porvenir", provinceId: "1301" },
{ id: "130103", name: "Florencia de Mora", provinceId: "1301" },
{ id: "130104", name: "Huanchaco", provinceId: "1301" },
{ id: "130105", name: "La Esperanza", provinceId: "1301" },
{ id: "130106", name: "Laredo", provinceId: "1301" },
{ id: "130107", name: "Moche", provinceId: "1301" },
{ id: "130108", name: "Poroto", provinceId: "1301" },
{ id: "130109", name: "Salaverry", provinceId: "1301" },
{ id: "130110", name: "Simbal", provinceId: "1301" },
{ id: "130111", name: "Victor Larco Herrera", provinceId: "1301" },
// La Libertad - Ascope (1302)
{ id: "130201", name: "Ascope", provinceId: "1302" },
{ id: "130202", name: "Chicama", provinceId: "1302" },
{ id: "130203", name: "Chocope", provinceId: "1302" },
{ id: "130204", name: "Magdalena de Cao", provinceId: "1302" },
{ id: "130205", name: "Paijan", provinceId: "1302" },
{ id: "130206", name: "Rázuri", provinceId: "1302" },
{ id: "130207", name: "Santiago de Cao", provinceId: "1302" },
{ id: "130208", name: "Casa Grande", provinceId: "1302" },
// La Libertad - Bolívar (1303)
{ id: "130301", name: "Bolívar", provinceId: "1303" },
{ id: "130302", name: "Bambamarca", provinceId: "1303" },
{ id: "130303", name: "Condormarca", provinceId: "1303" },
{ id: "130304", name: "Longotea", provinceId: "1303" },
{ id: "130305", name: "Uchumarca", provinceId: "1303" },
{ id: "130306", name: "Ucuncha", provinceId: "1303" },
// La Libertad - Chepén (1304)
{ id: "130401", name: "Chepen", provinceId: "1304" },
{ id: "130402", name: "Pacanga", provinceId: "1304" },
{ id: "130403", name: "Pueblo Nuevo", provinceId: "1304" },
// La Libertad - Julcán (1305)
{ id: "130501", name: "Julcan", provinceId: "1305" },
{ id: "130502", name: "Calamarca", provinceId: "1305" },
{ id: "130503", name: "Carabamba", provinceId: "1305" },
{ id: "130504", name: "Huaso", provinceId: "1305" },
// La Libertad - Otuzco (1306)
{ id: "130601", name: "Otuzco", provinceId: "1306" },
{ id: "130602", name: "Agallpampa", provinceId: "1306" },
{ id: "130604", name: "Chugay", provinceId: "1306" },
{ id: "130605", name: "Cochorco", provinceId: "1306" },
{ id: "130606", name: "Huarango", provinceId: "1306" },
{ id: "130607", name: "Huaylillas", provinceId: "1306" },
{ id: "130608", name: "La Cuesta", provinceId: "1306" },
{ id: "130610", name: "Mache", provinceId: "1306" },
{ id: "130611", name: "Paranday", provinceId: "1306" },
{ id: "130612", name: "Salpo", provinceId: "1306" },
{ id: "130613", name: "Sinsicap", provinceId: "1306" },
{ id: "130614", name: "Usquil", provinceId: "1306" },
// La Libertad - Gran Chimú (1307)
{ id: "130701", name: "Cascas", provinceId: "1307" },
{ id: "130702", name: "Lucma", provinceId: "1307" },
{ id: "130703", name: "Marmot", provinceId: "1307" },
{ id: "130704", name: "Sayapullo", provinceId: "1307" },
// La Libertad - Pacasmayo (1308)
{ id: "130801", name: "San Pedro de Lloc", provinceId: "1308" },
{ id: "130802", name: "Guadalupe", provinceId: "1308" },
{ id: "130803", name: "Jequetepeque", provinceId: "1308" },
{ id: "130804", name: "Pacasmayo", provinceId: "1308" },
{ id: "130805", name: "San José", provinceId: "1308" },
// La Libertad - Pataz (1309)
{ id: "130901", name: "Tayabamba", provinceId: "1309" },
{ id: "130902", name: "Buldibuyo", provinceId: "1309" },
{ id: "130903", name: "Chillia", provinceId: "1309" },
{ id: "130904", name: "Huancaspata", provinceId: "1309" },
{ id: "130905", name: "Huaylillas", provinceId: "1309" },
{ id: "130906", name: "Huayo", provinceId: "1309" },
{ id: "130907", name: "Ongon", provinceId: "1309" },
{ id: "130908", name: "Parcoy", provinceId: "1309" },
{ id: "130909", name: "Pataz", provinceId: "1309" },
{ id: "130910", name: "Pias", provinceId: "1309" },
{ id: "130911", name: "Santiago de Challas", provinceId: "1309" },
{ id: "130912", name: "Taurija", provinceId: "1309" },
{ id: "130913", name: "Urpay", provinceId: "1309" },
// La Libertad - Sánchez Carrión (1310)
{ id: "131001", name: "Huamachuco", provinceId: "1310" },
{ id: "131002", name: "Chugay", provinceId: "1310" },
{ id: "131003", name: "Cochorco", provinceId: "1310" },
{ id: "131004", name: "Curgos", provinceId: "1310" },
{ id: "131005", name: "Marcabal", provinceId: "1310" },
{ id: "131006", name: "Sanagoran", provinceId: "1310" },
{ id: "131007", name: "Sarin", provinceId: "1310" },
{ id: "131008", name: "Sartimbamba", provinceId: "1310" },
// La Libertad - Santiago de Chuco (1311)
{ id: "131101", name: "Santiago de Chuco", provinceId: "1311" },
{ id: "131102", name: "Angasmarca", provinceId: "1311" },
{ id: "131103", name: "Cachicadan", provinceId: "1311" },
{ id: "131104", name: "Mollebamba", provinceId: "1311" },
{ id: "131105", name: "Mollepata", provinceId: "1311" },
{ id: "131106", name: "Quiruvilca", provinceId: "1311" },
{ id: "131107", name: "Santa Cruz de Chuca", provinceId: "1311" },
{ id: "131108", name: "Sitabamba", provinceId: "1311" },
// La Libertad - Virú (1312)
{ id: "131201", name: "Viru", provinceId: "1312" },
{ id: "131202", name: "Chao", provinceId: "1312" },
{ id: "131203", name: "Guadalupito", provinceId: "1312" },
// Lambayeque - Chiclayo (1401)
{ id: "140101", name: "Chiclayo", provinceId: "1401" },
{ id: "140102", name: "Chongoyape", provinceId: "1401" },
{ id: "140103", name: "Eten", provinceId: "1401" },
{ id: "140104", name: "Eten Puerto", provinceId: "1401" },
{ id: "140105", name: "José Leonardo Ortiz", provinceId: "1401" },
{ id: "140106", name: "La Victoria", provinceId: "1401" },
{ id: "140107", name: "Lagunas", provinceId: "1401" },
{ id: "140108", name: "Monsefu", provinceId: "1401" },
{ id: "140109", name: "Nueva Arica", provinceId: "1401" },
{ id: "140110", name: "Oyotun", provinceId: "1401" },
{ id: "140111", name: "Picsi", provinceId: "1401" },
{ id: "140112", name: "Pimentel", provinceId: "1401" },
{ id: "140113", name: "Reque", provinceId: "1401" },
{ id: "140114", name: "Santa Rosa", provinceId: "1401" },
{ id: "140115", name: "Saña", provinceId: "1401" },
{ id: "140116", name: "Cayalti", provinceId: "1401" },
{ id: "140117", name: "Patapo", provinceId: "1401" },
{ id: "140118", name: "Pomalca", provinceId: "1401" },
{ id: "140119", name: "Pucala", provinceId: "1401" },
{ id: "140120", name: "Tumán", provinceId: "1401" },
// Lambayeque - Ferreñafe (1402)
{ id: "140201", name: "Ferreñafe", provinceId: "1402" },
{ id: "140202", name: "Cañaris", provinceId: "1402" },
{ id: "140203", name: "Incahuasi", provinceId: "1402" },
{ id: "140204", name: "Manuel Antonio Mesones Muro", provinceId: "1402" },
{ id: "140205", name: "Pitipo", provinceId: "1402" },
{ id: "140206", name: "Pueblo Nuevo", provinceId: "1402" },
// Lambayeque - Lambayeque (1403)
{ id: "140301", name: "Lambayeque", provinceId: "1403" },
{ id: "140302", name: "Chochope", provinceId: "1403" },
{ id: "140303", name: "Illimo", provinceId: "1403" },
{ id: "140304", name: "Jayanca", provinceId: "1403" },
{ id: "140305", name: "Mochumi", provinceId: "1403" },
{ id: "140306", name: "Morrope", provinceId: "1403" },
{ id: "140307", name: "Motupe", provinceId: "1403" },
{ id: "140308", name: "Olmos", provinceId: "1403" },
{ id: "140309", name: "Pacora", provinceId: "1403" },
{ id: "140310", name: "Salas", provinceId: "1403" },
{ id: "140311", name: "San José", provinceId: "1403" },
{ id: "140312", name: "Tucume", provinceId: "1403" },
// Lima - Barranca (1501)
{ id: "150101", name: "Barranca", provinceId: "1501" },
{ id: "150102", name: "Paramonga", provinceId: "1501" },
{ id: "150103", name: "Pativilca", provinceId: "1501" },
{ id: "150104", name: "Supe", provinceId: "1501" },
{ id: "150105", name: "Supe Puerto", provinceId: "1501" },
// Lima - Cajatambo (1502)
{ id: "150201", name: "Cajatambo", provinceId: "1502" },
{ id: "150202", name: "Copa", provinceId: "1502" },
{ id: "150203", name: "Gorgor", provinceId: "1502" },
{ id: "150204", name: "Huancapon", provinceId: "1502" },
{ id: "150205", name: "Manas", provinceId: "1502" },
// Lima - Canta (1503)
{ id: "150301", name: "Canta", provinceId: "1503" },
{ id: "150302", name: "Arahuay", provinceId: "1503" },
{ id: "150303", name: "Huamantanga", provinceId: "1503" },
{ id: "150304", name: "Huaros", provinceId: "1503" },
{ id: "150305", name: "Lachaqui", provinceId: "1503" },
{ id: "150306", name: "San Buenaventura", provinceId: "1503" },
{ id: "150307", name: "Santa Rosa de Quives", provinceId: "1503" },
// Lima - Cañete (1504)
{ id: "150401", name: "San Vicente de Cañete", provinceId: "1504" },
{ id: "150402", name: "Asia", provinceId: "1504" },
{ id: "150403", name: "Calango", provinceId: "1504" },
{ id: "150404", name: "Cerro Azul", provinceId: "1504" },
{ id: "150405", name: "Coayllo", provinceId: "1504" },
{ id: "150406", name: "Chilca", provinceId: "1504" },
{ id: "150407", name: "Imperial", provinceId: "1504" },
{ id: "150408", name: "Lunahuana", provinceId: "1504" },
{ id: "150409", name: "Mala", provinceId: "1504" },
{ id: "150410", name: "Nuevo Imperial", provinceId: "1504" },
{ id: "150411", name: "Pacaran", provinceId: "1504" },
{ id: "150412", name: "Quilmana", provinceId: "1504" },
{ id: "150413", name: "San Antonio", provinceId: "1504" },
{ id: "150414", name: "San Luis", provinceId: "1504" },
{ id: "150415", name: "Santa Cruz de Flores", provinceId: "1504" },
{ id: "150416", name: "Zúñiga", provinceId: "1504" },
// Lima - Huaral (1505)
{ id: "150501", name: "Huaral", provinceId: "1505" },
{ id: "150502", name: "Atavillos Alto", provinceId: "1505" },
{ id: "150503", name: "Atavillos Bajo", provinceId: "1505" },
{ id: "150504", name: "Aucallama", provinceId: "1505" },
{ id: "150505", name: "Chancay", provinceId: "1505" },
{ id: "150506", name: "Ihuari", provinceId: "1505" },
{ id: "150507", name: "Lampian", provinceId: "1505" },
{ id: "150508", name: "Pacaraos", provinceId: "1505" },
{ id: "150509", name: "San Miguel de Acos", provinceId: "1505" },
{ id: "150510", name: "Santa Cruz de Andahuasi", provinceId: "1505" },
{ id: "150511", name: "Sumbilca", provinceId: "1505" },
{ id: "150512", name: "Veintisiete de Noviembre", provinceId: "1505" },
// Lima - Huarochirí (1506)
{ id: "150601", name: "Matucana", provinceId: "1506" },
{ id: "150602", name: "Antioquia", provinceId: "1506" },
{ id: "150603", name: "Callahuanca", provinceId: "1506" },
{ id: "150604", name: "Carampoma", provinceId: "1506" },
{ id: "150605", name: "Chicla", provinceId: "1506" },
{ id: "150606", name: "Cuenca", provinceId: "1506" },
{ id: "150607", name: "Huachupampa", provinceId: "1506" },
{ id: "150608", name: "Huanza", provinceId: "1506" },
{ id: "150609", name: "Huarochiri", provinceId: "1506" },
{ id: "150610", name: "Lahuaytambo", provinceId: "1506" },
{ id: "150611", name: "Langa", provinceId: "1506" },
{ id: "150612", name: "Laraos", provinceId: "1506" },
{ id: "150613", name: "Mariatana", provinceId: "1506" },
{ id: "150614", name: "Ricardo Palma", provinceId: "1506" },
{ id: "150615", name: "San Andrés de Tupicocha", provinceId: "1506" },
{ id: "150616", name: "San Antonio", provinceId: "1506" },
{ id: "150617", name: "San Bartolomé", provinceId: "1506" },
{ id: "150618", name: "San Damián", provinceId: "1506" },
{ id: "150619", name: "San Juan de Iris", provinceId: "1506" },
{ id: "150620", name: "San Juan de Tantaranche", provinceId: "1506" },
{ id: "150621", name: "San Lorenzo de Quinti", provinceId: "1506" },
{ id: "150622", name: "San Mateo", provinceId: "1506" },
{ id: "150623", name: "San Mateo de Otao", provinceId: "1506" },
{ id: "150624", name: "San Pedro de Casta", provinceId: "1506" },
{ id: "150625", name: "San Pedro de Huancayre", provinceId: "1506" },
{ id: "150626", name: "Sangallaya", provinceId: "1506" },
{ id: "150627", name: "Santa Cruz de Cocachacra", provinceId: "1506" },
{ id: "150628", name: "Santa Eulalia", provinceId: "1506" },
{ id: "150629", name: "Santiago de Anchucaya", provinceId: "1506" },
{ id: "150630", name: "Santiago de Tuna", provinceId: "1506" },
{ id: "150631", name: "Santo Domingo de los Olleros", provinceId: "1506" },
{ id: "150632", name: "Surco", provinceId: "1506" },
// Lima - Huaura (1507)
{ id: "150701", name: "Huacho", provinceId: "1507" },
{ id: "150702", name: "Ambar", provinceId: "1507" },
{ id: "150704", name: "Caleta de Carquin", provinceId: "1507" },
{ id: "150705", name: "Checras", provinceId: "1507" },
{ id: "150706", name: "Hualmay", provinceId: "1507" },
{ id: "150707", name: "Huaura", provinceId: "1507" },
{ id: "150708", name: "Leoncio Prado", provinceId: "1507" },
{ id: "150709", name: "Paccho", provinceId: "1507" },
{ id: "150711", name: "Santa Leonor", provinceId: "1507" },
{ id: "150712", name: "Santa María", provinceId: "1507" },
{ id: "150713", name: "Sayan", provinceId: "1507" },
{ id: "150716", name: "Vegueta", provinceId: "1507" },
// Lima - Lima (1508)
{ id: "150101", name: "Ancón", provinceId: "1508" },
{ id: "150102", name: "Ate", provinceId: "1508" },
{ id: "150103", name: "Barranco", provinceId: "1508" },
{ id: "150104", name: "Carabayllo", provinceId: "1508" },
{ id: "150105", name: "Chaclacayo", provinceId: "1508" },
{ id: "150106", name: "Chorrillos", provinceId: "1508" },
{ id: "150107", name: "Cieneguilla", provinceId: "1508" },
{ id: "150108", name: "Comas", provinceId: "1508" },
{ id: "150109", name: "El Agustino", provinceId: "1508" },
{ id: "150110", name: "Independencia", provinceId: "1508" },
{ id: "150111", name: "Jesús María", provinceId: "1508" },
{ id: "150112", name: "La Molina", provinceId: "1508" },
{ id: "150113", name: "La Victoria", provinceId: "1508" },
{ id: "150114", name: "Lima", provinceId: "1508" },
{ id: "150115", name: "Lince", provinceId: "1508" },
{ id: "150116", name: "Los Olivos", provinceId: "1508" },
{ id: "150117", name: "Lurigancho", provinceId: "1508" },
{ id: "150118", name: "Lurin", provinceId: "1508" },
{ id: "150119", name: "Magdalena del Mar", provinceId: "1508" },
{ id: "150120", name: "Pueblo Libre", provinceId: "1508" },
{ id: "150121", name: "Miraflores", provinceId: "1508" },
{ id: "150122", name: "Pachacamac", provinceId: "1508" },
{ id: "150123", name: "Pucusana", provinceId: "1508" },
{ id: "150124", name: "Puente Piedra", provinceId: "1508" },
{ id: "150125", name: "Punta Hermosa", provinceId: "1508" },
{ id: "150126", name: "Punta Negra", provinceId: "1508" },
{ id: "150127", name: "Rímac", provinceId: "1508" },
{ id: "150128", name: "San Bartolo", provinceId: "1508" },
{ id: "150129", name: "San Borja", provinceId: "1508" },
{ id: "150130", name: "San Isidro", provinceId: "1508" },
{ id: "150131", name: "San Juan de Lurigancho", provinceId: "1508" },
{ id: "150132", name: "San Juan de Miraflores", provinceId: "1508" },
{ id: "150133", name: "San Luis", provinceId: "1508" },
{ id: "150134", name: "San Martín de Porres", provinceId: "1508" },
{ id: "150135", name: "San Miguel", provinceId: "1508" },
{ id: "150136", name: "Santa Anita", provinceId: "1508" },
{ id: "150137", name: "Santa María del Mar", provinceId: "1508" },
{ id: "150138", name: "Santa Rosa", provinceId: "1508" },
{ id: "150139", name: "Santiago de Surco", provinceId: "1508" },
{ id: "150140", name: "Surquillo", provinceId: "1508" },
{ id: "150141", name: "Villa El Salvador", provinceId: "1508" },
{ id: "150142", name: "Villa María del Triunfo", provinceId: "1508" },
// Lima - Oyón (1509)
{ id: "150901", name: "Oyon", provinceId: "1509" },
{ id: "150902", name: "Andajes", provinceId: "1509" },
{ id: "150903", name: "Caujul", provinceId: "1509" },
{ id: "150904", name: "Cochamarca", provinceId: "1509" },
{ id: "150905", name: "Navan", provinceId: "1509" },
{ id: "150906", name: "Pachangara", provinceId: "1509" },
// Lima - Yauyos (1510)
{ id: "151001", name: "Yauyos", provinceId: "1510" },
{ id: "151002", name: "Alis", provinceId: "1510" },
{ id: "151003", name: "Allauca", provinceId: "1510" },
{ id: "151004", name: "Ayaviri", provinceId: "1510" },
{ id: "151005", name: "Azángaro", provinceId: "1510" },
{ id: "151006", name: "Cacra", provinceId: "1510" },
{ id: "151007", name: "Carania", provinceId: "1510" },
{ id: "151008", name: "Catahuasi", provinceId: "1510" },
{ id: "151009", name: "Chocos", provinceId: "1510" },
{ id: "151010", name: "Cochas", provinceId: "1510" },
{ id: "151011", name: "Colonia", provinceId: "1510" },
{ id: "151012", name: "Hongos", provinceId: "1510" },
{ id: "151013", name: "Huampara", provinceId: "1510" },
{ id: "151014", name: "Huancaya", provinceId: "1510" },
{ id: "151015", name: "Huangascar", provinceId: "1510" },
{ id: "151016", name: "Huantan", provinceId: "1510" },
{ id: "151017", name: "Huañec", provinceId: "1510" },
{ id: "151018", name: "Laraos", provinceId: "1510" },
{ id: "151019", name: "Lincha", provinceId: "1510" },
{ id: "151020", name: "Madean", provinceId: "1510" },
{ id: "151021", name: "Miraflores", provinceId: "1510" },
{ id: "151022", name: "Omas", provinceId: "1510" },
{ id: "151023", name: "Putinza", provinceId: "1510" },
{ id: "151024", name: "Quinches", provinceId: "1510" },
{ id: "151025", name: "Quinocay", provinceId: "1510" },
{ id: "151026", name: "San Joaquín", provinceId: "1510" },
{ id: "151027", name: "San Pedro de Pilas", provinceId: "1510" },
{ id: "151028", name: "Tanta", provinceId: "1510" },
{ id: "151029", name: "Tauripampa", provinceId: "1510" },
{ id: "151030", name: "Tomas", provinceId: "1510" },
{ id: "151031", name: "Tupe", provinceId: "1510" },
{ id: "151032", name: "Viñac", provinceId: "1510" },
{ id: "151033", name: "Vitis", provinceId: "1510" },
// Loreto - Maynas (1601)
{ id: "160101", name: "Iquitos", provinceId: "1601" },
{ id: "160102", name: "Alto Nanay", provinceId: "1601" },
{ id: "160103", name: "Fernando Lores", provinceId: "1601" },
{ id: "160104", name: "Indiana", provinceId: "1601" },
{ id: "160105", name: "Las Amazonas", provinceId: "1601" },
{ id: "160106", name: "Mazán", provinceId: "1601" },
{ id: "160107", name: "Napo", provinceId: "1601" },
{ id: "160108", name: "Punchana", provinceId: "1601" },
{ id: "160110", name: "Torres Causana", provinceId: "1601" },
{ id: "160112", name: "Belén", provinceId: "1601" },
{ id: "160113", name: "San Juan Bautista", provinceId: "1601" },
// Loreto - Putumayo (1602)
{ id: "160201", name: "Putumayo", provinceId: "1602" },
{ id: "160202", name: "Rosa Panduro", provinceId: "1602" },
{ id: "160203", name: "Teniente Manuel Clavero", provinceId: "1602" },
{ id: "160204", name: "Yavarí", provinceId: "1602" },
// Loreto - Alto Amazonas (1603)
{ id: "160301", name: "Yurimaguas", provinceId: "1603" },
{ id: "160302", name: "Balsapuerto", provinceId: "1603" },
{ id: "160305", name: "Jeberos", provinceId: "1603" },
{ id: "160306", name: "Lagunas", provinceId: "1603" },
{ id: "160310", name: "Santa Cruz", provinceId: "1603" },
{ id: "160311", name: "Teniente Cesar López Rojas", provinceId: "1603" },
// Loreto - Loreto (1604)
{ id: "160401", name: "Nauta", provinceId: "1604" },
{ id: "160402", name: "Parinari", provinceId: "1604" },
{ id: "160403", name: "Tigre", provinceId: "1604" },
{ id: "160404", name: "Trompeteros", provinceId: "1604" },
{ id: "160405", name: "Urarinas", provinceId: "1604" },
// Loreto - Mariscal Ramón Castilla (1605)
{ id: "160501", name: "Ramón Castilla", provinceId: "1605" },
{ id: "160502", name: "Pebas", provinceId: "1605" },
{ id: "160503", name: "Yavari", provinceId: "1605" },
{ id: "160504", name: "San Pablo", provinceId: "1605" },
// Loreto - Requena (1606)
{ id: "160601", name: "Requena", provinceId: "1606" },
{ id: "160602", name: "Alto Tapiche", provinceId: "1606" },
{ id: "160603", name: "Capelo", provinceId: "1606" },
{ id: "160604", name: "Emilio San Martín", provinceId: "1606" },
{ id: "160605", name: "Maquia", provinceId: "1606" },
{ id: "160606", name: "Puinahua", provinceId: "1606" },
{ id: "160607", name: "Saquena", provinceId: "1606" },
{ id: "160608", name: "Soplin", provinceId: "1606" },
{ id: "160609", name: "Tapiche", provinceId: "1606" },
{ id: "160610", name: "Jenaro Herrera", provinceId: "1606" },
{ id: "160611", name: "Yaquerana", provinceId: "1606" },
// Loreto - Ucayali (1607)
{ id: "160701", name: "Contamana", provinceId: "1607" },
{ id: "160702", name: "Inahuaya", provinceId: "1607" },
{ id: "160703", name: "Padre Márquez", provinceId: "1607" },
{ id: "160704", name: "Pampa Hermosa", provinceId: "1607" },
{ id: "160705", name: "Sarayacu", provinceId: "1607" },
{ id: "160706", name: "Vargas Guerra", provinceId: "1607" },
// Loreto - Datem del Marañón (1608)
{ id: "160801", name: "Barranca", provinceId: "1608" },
{ id: "160802", name: "Cahuapanas", provinceId: "1608" },
{ id: "160803", name: "Manseriche", provinceId: "1608" },
{ id: "160804", name: "Morona", provinceId: "1608" },
{ id: "160805", name: "Pastaza", provinceId: "1608" },
{ id: "160806", name: "Andoas", provinceId: "1608" },
// Madre de Dios - Tambopata (1701)
{ id: "170101", name: "Tambopata", provinceId: "1701" },
{ id: "170102", name: "Inambari", provinceId: "1701" },
{ id: "170103", name: "Las Piedras", provinceId: "1701" },
{ id: "170104", name: "Laberinto", provinceId: "1701" },
// Madre de Dios - Manu (1702)
{ id: "170201", name: "Fitzcarrald", provinceId: "1702" },
{ id: "170202", name: "Madre de Dios", provinceId: "1702" },
{ id: "170203", name: "Huepetuhe", provinceId: "1702" },
{ id: "170204", name: "Manu", provinceId: "1702" },
// Madre de Dios - Tahuamanu (1703)
{ id: "170301", name: "Iñapari", provinceId: "1703" },
{ id: "170302", name: "Iberia", provinceId: "1703" },
{ id: "170303", name: "Tahuamanu", provinceId: "1703" },
// Moquegua - Mariscal Nieto (1801)
{ id: "180101", name: "Moquegua", provinceId: "1801" },
{ id: "180102", name: "Carumas", provinceId: "1801" },
{ id: "180103", name: "Cuchumbaya", provinceId: "1801" },
{ id: "180104", name: "Samegua", provinceId: "1801" },
{ id: "180105", name: "San Cristóbal", provinceId: "1801" },
{ id: "180106", name: "Torata", provinceId: "1801" },
// Moquegua - General Sánchez Cerro (1802)
{ id: "180201", name: "Omate", provinceId: "1802" },
{ id: "180202", name: "Chojata", provinceId: "1802" },
{ id: "180203", name: "Coalaque", provinceId: "1802" },
{ id: "180204", name: "Ichuña", provinceId: "1802" },
{ id: "180205", name: "La Capilla", provinceId: "1802" },
{ id: "180206", name: "Lloque", provinceId: "1802" },
{ id: "180207", name: "Matalaque", provinceId: "1802" },
{ id: "180208", name: "Puquina", provinceId: "1802" },
{ id: "180209", name: "Quinistaquillas", provinceId: "1802" },
{ id: "180210", name: "Ubinas", provinceId: "1802" },
{ id: "180211", name: "Yunga", provinceId: "1802" },
// Moquegua - Ilo (1803)
{ id: "180301", name: "Ilo", provinceId: "1803" },
{ id: "180302", name: "El Algodonal", provinceId: "1803" },
{ id: "180303", name: "Pacocha", provinceId: "1803" },
// Pasco - Pasco (1901)
{ id: "190101", name: "Chaupimarca", provinceId: "1901" },
{ id: "190103", name: "Huachon", provinceId: "1901" },
{ id: "190104", name: "Huariaca", provinceId: "1901" },
{ id: "190105", name: "Huayllay", provinceId: "1901" },
{ id: "190106", name: "Ninacaca", provinceId: "1901" },
{ id: "190107", name: "Pallanchacra", provinceId: "1901" },
{ id: "190108", name: "Paucartambo", provinceId: "1901" },
{ id: "190109", name: "San Francisco de Asís de Yarusyacán", provinceId: "1901" },
{ id: "190110", name: "Simon Bolívar", provinceId: "1901" },
{ id: "190111", name: "Ticlacayan", provinceId: "1901" },
{ id: "190112", name: "Tinyahuarco", provinceId: "1901" },
{ id: "190113", name: "Vicco", provinceId: "1901" },
{ id: "190114", name: "Yanacancha", provinceId: "1901" },
// Pasco - Oxapampa (1902)
{ id: "190201", name: "Oxapampa", provinceId: "1902" },
{ id: "190202", name: "Chontabamba", provinceId: "1902" },
{ id: "190203", name: "Huancabamba", provinceId: "1902" },
{ id: "190204", name: "Palcazu", provinceId: "1902" },
{ id: "190205", name: "Pozuzo", provinceId: "1902" },
{ id: "190206", name: "Puerto Bermúdez", provinceId: "1902" },
{ id: "190207", name: "Villa Rica", provinceId: "1902" },
{ id: "190208", name: "Constitución", provinceId: "1902" },
// Pasco - Daniel A. Carrión (1903)
{ id: "190301", name: "Yanahuanca", provinceId: "1903" },
{ id: "190302", name: "Chacayan", provinceId: "1903" },
{ id: "190303", name: "Goyllarisquizga", provinceId: "1903" },
{ id: "190304", name: "Paucar", provinceId: "1903" },
{ id: "190305", name: "San Pedro de Pillao", provinceId: "1903" },
{ id: "190306", name: "Santa Ana de Tusi", provinceId: "1903" },
{ id: "190307", name: "Tapuc", provinceId: "1903" },
{ id: "190308", name: "Vilcabamba", provinceId: "1903" },
// Piura - Ayabaca (2001)
{ id: "200101", name: "Ayabaca", provinceId: "2001" },
{ id: "200102", name: "Frias", provinceId: "2001" },
{ id: "200103", name: "Jilili", provinceId: "2001" },
{ id: "200104", name: "Lagunas", provinceId: "2001" },
{ id: "200105", name: "Montero", provinceId: "2001" },
{ id: "200106", name: "Pacaipampa", provinceId: "2001" },
{ id: "200107", name: "Paimas", provinceId: "2001" },
{ id: "200108", name: "Sapillica", provinceId: "2001" },
{ id: "200109", name: "Sicchez", provinceId: "2001" },
{ id: "200110", name: "Suyo", provinceId: "2001" },
// Piura - Huancabamba (2002)
{ id: "200201", name: "Huancabamba", provinceId: "2002" },
{ id: "200202", name: "Canchaque", provinceId: "2002" },
{ id: "200203", name: "El Carmen de la Frontera", provinceId: "2002" },
{ id: "200204", name: "Huarmaca", provinceId: "2002" },
{ id: "200205", name: "Lalaquiz", provinceId: "2002" },
{ id: "200206", name: "San Miguel de El Faique", provinceId: "2002" },
{ id: "200207", name: "Sondor", provinceId: "2002" },
{ id: "200208", name: "Sondorillo", provinceId: "2002" },
// Piura - Morropón (2003)
{ id: "200301", name: "Chulucanas", provinceId: "2003" },
{ id: "200302", name: "Buenos Aires", provinceId: "2003" },
{ id: "200303", name: "Chalaco", provinceId: "2003" },
{ id: "200304", name: "La Matanza", provinceId: "2003" },
{ id: "200305", name: "Morropon", provinceId: "2003" },
{ id: "200306", name: "Salitral", provinceId: "2003" },
{ id: "200307", name: "San Juan de Bigote", provinceId: "2003" },
{ id: "200308", name: "Santa Catalina de Mossa", provinceId: "2003" },
{ id: "200309", name: "Santo Domingo", provinceId: "2003" },
{ id: "200310", name: "Yamango", provinceId: "2003" },
// Piura - Piura (2004)
{ id: "200401", name: "Piura", provinceId: "2004" },
{ id: "200404", name: "Castilla", provinceId: "2004" },
{ id: "200405", name: "Catacaos", provinceId: "2004" },
{ id: "200407", name: "Cura Mori", provinceId: "2004" },
{ id: "200408", name: "El Tallan", provinceId: "2004" },
{ id: "200409", name: "La Arena", provinceId: "2004" },
{ id: "200410", name: "La Unión", provinceId: "2004" },
{ id: "200411", name: "Las Lomas", provinceId: "2004" },
{ id: "200414", name: "Tambo Grande", provinceId: "2004" },
{ id: "200415", name: "Veintiseis de Octubre", provinceId: "2004" },
// Piura - Sechura (2005)
{ id: "200501", name: "Sechura", provinceId: "2005" },
{ id: "200502", name: "Bellavista de la Unión", provinceId: "2005" },
{ id: "200503", name: "Bernal", provinceId: "2005" },
{ id: "200504", name: "Cristo Nos Valga", provinceId: "2005" },
{ id: "200505", name: "Vice", provinceId: "2005" },
{ id: "200506", name: "Rinconada Llicuar", provinceId: "2005" },
// Piura - Sullana (2006)
{ id: "200601", name: "Sullana", provinceId: "2006" },
{ id: "200602", name: "Bellavista", provinceId: "2006" },
{ id: "200603", name: "Ignacio Escudero", provinceId: "2006" },
{ id: "200604", name: "Lancones", provinceId: "2006" },
{ id: "200605", name: "Marcavelica", provinceId: "2006" },
{ id: "200606", name: "Miguel Checa", provinceId: "2006" },
{ id: "200607", name: "Querecotillo", provinceId: "2006" },
{ id: "200608", name: "Salitral", provinceId: "2006" },
// Piura - Paita (2007)
{ id: "200701", name: "Paita", provinceId: "2007" },
{ id: "200702", name: "Amotape", provinceId: "2007" },
{ id: "200703", name: "Arenal", provinceId: "2007" },
{ id: "200704", name: "Colan", provinceId: "2007" },
{ id: "200705", name: "La Huaca", provinceId: "2007" },
{ id: "200706", name: "Tamarindo", provinceId: "2007" },
{ id: "200707", name: "Vichayo", provinceId: "2007" },
// Piura - Talara (2008)
{ id: "200801", name: "Pariñas", provinceId: "2008" },
{ id: "200802", name: "El Alto", provinceId: "2008" },
{ id: "200803", name: "La Brea", provinceId: "2008" },
{ id: "200804", name: "Lobitos", provinceId: "2008" },
{ id: "200805", name: "Los Organos", provinceId: "2008" },
{ id: "200806", name: "Mancora", provinceId: "2008" },
// Puno - San Román (2101)
{ id: "210101", name: "Juliaca", provinceId: "2101" },
{ id: "210102", name: "Cabana", provinceId: "2101" },
{ id: "210103", name: "Cabanillas", provinceId: "2101" },
{ id: "210104", name: "Caracoto", provinceId: "2101" },
// Puno - Puno (2102)
{ id: "210201", name: "Puno", provinceId: "2102" },
{ id: "210202", name: "Acora", provinceId: "2102" },
{ id: "210203", name: "Amantani", provinceId: "2102" },
{ id: "210204", name: "Atuncolla", provinceId: "2102" },
{ id: "210205", name: "Capachica", provinceId: "2102" },
{ id: "210206", name: "Chucuito", provinceId: "2102" },
{ id: "210207", name: "Coata", provinceId: "2102" },
{ id: "210208", name: "Huata", provinceId: "2102" },
{ id: "210209", name: "Mañazo", provinceId: "2102" },
{ id: "210210", name: "Paucarcolla", provinceId: "2102" },
{ id: "210211", name: "Pichacani", provinceId: "2102" },
{ id: "210212", name: "Plateria", provinceId: "2102" },
{ id: "210213", name: "San Antonio", provinceId: "2102" },
{ id: "210214", name: "Tiquillaca", provinceId: "2102" },
{ id: "210215", name: "Vilque", provinceId: "2102" },
// Puno - Azángaro (2103)
{ id: "210301", name: "Azángaro", provinceId: "2103" },
{ id: "210302", name: "Achaya", provinceId: "2103" },
{ id: "210303", name: "Arapa", provinceId: "2103" },
{ id: "210304", name: "Asillo", provinceId: "2103" },
{ id: "210305", name: "Caminaca", provinceId: "2103" },
{ id: "210306", name: "Chupa", provinceId: "2103" },
{ id: "210307", name: "José Domingo Choquehuanca", provinceId: "2103" },
{ id: "210308", name: "Muñani", provinceId: "2103" },
{ id: "210309", name: "Potoni", provinceId: "2103" },
{ id: "210310", name: "Saman", provinceId: "2103" },
{ id: "210311", name: "San Anton", provinceId: "2103" },
{ id: "210312", name: "San José", provinceId: "2103" },
{ id: "210313", name: "San Juan de Salinas", provinceId: "2103" },
{ id: "210314", name: "Santiago de Pupuja", provinceId: "2103" },
{ id: "210315", name: "Tirapata", provinceId: "2103" },
// Puno - Chucuito (2104)
{ id: "210401", name: "Juli", provinceId: "2104" },
{ id: "210402", name: "Desaguadero", provinceId: "2104" },
{ id: "210403", name: "Huacullani", provinceId: "2104" },
{ id: "210404", name: "Kelluyo", provinceId: "2104" },
{ id: "210405", name: "Pisacoma", provinceId: "2104" },
{ id: "210406", name: "Pomata", provinceId: "2104" },
{ id: "210407", name: "Zepita", provinceId: "2104" },
// Puno - El Collao (2105)
{ id: "210501", name: "Ilave", provinceId: "2105" },
{ id: "210502", name: "Capazo", provinceId: "2105" },
{ id: "210503", name: "Pilcuyo", provinceId: "2105" },
{ id: "210504", name: "Santa Rosa", provinceId: "2105" },
{ id: "210505", name: "Conduriri", provinceId: "2105" },
// Puno - Melgar (2106)
{ id: "210601", name: "Ayaviri", provinceId: "2106" },
{ id: "210602", name: "Antauta", provinceId: "2106" },
{ id: "210603", name: "Cupi", provinceId: "2106" },
{ id: "210604", name: "Llalli", provinceId: "2106" },
{ id: "210605", name: "Macari", provinceId: "2106" },
{ id: "210606", name: "Nuñoa", provinceId: "2106" },
{ id: "210607", name: "Orurillo", provinceId: "2106" },
{ id: "210608", name: "Santa Rosa", provinceId: "2106" },
{ id: "210609", name: "Umachiri", provinceId: "2106" },
// Puno - Carabaya (2107)
{ id: "210701", name: "Macusani", provinceId: "2107" },
{ id: "210702", name: "Ajoyani", provinceId: "2107" },
{ id: "210703", name: "Ayapata", provinceId: "2107" },
{ id: "210704", name: "Coasa", provinceId: "2107" },
{ id: "210705", name: "Corani", provinceId: "2107" },
{ id: "210706", name: "Crucero", provinceId: "2107" },
{ id: "210707", name: "Ituata", provinceId: "2107" },
{ id: "210708", name: "Ollachea", provinceId: "2107" },
{ id: "210709", name: "San Gaban", provinceId: "2107" },
{ id: "210710", name: "Usicayos", provinceId: "2107" },
// Puno - Huancané (2108)
{ id: "210801", name: "Huancane", provinceId: "2108" },
{ id: "210802", name: "Cojata", provinceId: "2108" },
{ id: "210803", name: "Huatasani", provinceId: "2108" },
{ id: "210804", name: "Inchupalla", provinceId: "2108" },
{ id: "210805", name: "Pusi", provinceId: "2108" },
{ id: "210806", name: "Rosaspata", provinceId: "2108" },
{ id: "210807", name: "Taraco", provinceId: "2108" },
{ id: "210808", name: "Vilque Chico", provinceId: "2108" },
// Puno - Sandia (2109)
{ id: "210901", name: "Sandia", provinceId: "2109" },
{ id: "210902", name: "Cuyocuyo", provinceId: "2109" },
{ id: "210903", name: "Limbani", provinceId: "2109" },
{ id: "210904", name: "Patambuco", provinceId: "2109" },
{ id: "210905", name: "Phara", provinceId: "2109" },
{ id: "210906", name: "Quiaca", provinceId: "2109" },
{ id: "210907", name: "San Juan del Oro", provinceId: "2109" },
{ id: "210908", name: "Yanahuaya", provinceId: "2109" },
{ id: "210909", name: "Alto Inambari", provinceId: "2109" },
{ id: "210910", name: "San Pedro de Putina Punco", provinceId: "2109" },
// Puno - San Antonio de Putina (2110)
{ id: "211001", name: "Putina", provinceId: "2110" },
{ id: "211002", name: "Ananea", provinceId: "2110" },
{ id: "211003", name: "Pedro Vilca Apaza", provinceId: "2110" },
{ id: "211004", name: "Quilcapuncu", provinceId: "2110" },
{ id: "211005", name: "Sina", provinceId: "2110" },
// Puno - Lampa (2111)
{ id: "211101", name: "Lampa", provinceId: "2111" },
{ id: "211102", name: "Cabanilla", provinceId: "2111" },
{ id: "211103", name: "Calapuja", provinceId: "2111" },
{ id: "211104", name: "Nicasio", provinceId: "2111" },
{ id: "211105", name: "Ocuviri", provinceId: "2111" },
{ id: "211106", name: "Palca", provinceId: "2111" },
{ id: "211107", name: "Paratia", provinceId: "2111" },
{ id: "211108", name: "Pucara", provinceId: "2111" },
{ id: "211109", name: "Santa Lucia", provinceId: "2111" },
{ id: "211110", name: "Vilavila", provinceId: "2111" },
// Puno - Yunguyo (2112)
{ id: "211201", name: "Yunguyo", provinceId: "2112" },
{ id: "211202", name: "Anapia", provinceId: "2112" },
{ id: "211203", name: "Copani", provinceId: "2112" },
{ id: "211204", name: "Cuturapi", provinceId: "2112" },
{ id: "211205", name: "Ollaraya", provinceId: "2112" },
{ id: "211206", name: "Tinicachi", provinceId: "2112" },
{ id: "211207", name: "Unicachi", provinceId: "2112" },
// Puno - Moho (2113)
{ id: "211301", name: "Moho", provinceId: "2113" },
{ id: "211302", name: "Conima", provinceId: "2113" },
{ id: "211303", name: "Huayrapata", provinceId: "2113" },
{ id: "211304", name: "Tilali", provinceId: "2113" },
// San Martín - Bellavista (2201)
{ id: "220101", name: "Bellavista", provinceId: "2201" },
{ id: "220102", name: "Alto Biavo", provinceId: "2201" },
{ id: "220103", name: "Huallaga", provinceId: "2201" },
{ id: "220104", name: "San Pablo", provinceId: "2201" },
{ id: "220105", name: "San Rafael", provinceId: "2201" },
{ id: "220106", name: "Bajo Biavo", provinceId: "2201" },
// San Martín - El Dorado (2202)
{ id: "220201", name: "San José de Sisa", provinceId: "2202" },
{ id: "220202", name: "Agua Blanca", provinceId: "2202" },
{ id: "220203", name: "San Martín", provinceId: "2202" },
{ id: "220204", name: "Santa Rosa", provinceId: "2202" },
{ id: "220205", name: "Shatoja", provinceId: "2202" },
// San Martín - Huallaga (2203)
{ id: "220301", name: "Saposoa", provinceId: "2203" },
{ id: "220302", name: "Alto Saposoa", provinceId: "2203" },
{ id: "220303", name: "El Eslabón", provinceId: "2203" },
{ id: "220304", name: "Piscoyacu", provinceId: "2203" },
{ id: "220305", name: "Sacanche", provinceId: "2203" },
{ id: "220306", name: "Tingo de Saposoa", provinceId: "2203" },
// San Martín - Lamas (2204)
{ id: "220401", name: "Lamas", provinceId: "2204" },
{ id: "220402", name: "Alonso de Alvarado", provinceId: "2204" },
{ id: "220403", name: "Barranquita", provinceId: "2204" },
{ id: "220404", name: "Caynarachi", provinceId: "2204" },
{ id: "220405", name: "Cuñumbuqui", provinceId: "2204" },
{ id: "220406", name: "Pinto Recodo", provinceId: "2204" },
{ id: "220407", name: "Rumisapa", provinceId: "2204" },
{ id: "220408", name: "San Roque de Cumbaza", provinceId: "2204" },
{ id: "220409", name: "Shanao", provinceId: "2204" },
{ id: "220410", name: "Tabalosos", provinceId: "2204" },
{ id: "220411", name: "Zapatero", provinceId: "2204" },
// San Martín - Mariscal Cáceres (2205)
{ id: "220501", name: "Juanjuí", provinceId: "2205" },
{ id: "220502", name: "Campanilla", provinceId: "2205" },
{ id: "220503", name: "Huicungo", provinceId: "2205" },
{ id: "220504", name: "Pachiza", provinceId: "2205" },
{ id: "220505", name: "Pajarillo", provinceId: "2205" },
// San Martín - Moyobamba (2206)
{ id: "220601", name: "Moyobamba", provinceId: "2206" },
{ id: "220602", name: "Calzada", provinceId: "2206" },
{ id: "220603", name: "Habana", provinceId: "2206" },
{ id: "220604", name: "Jepelacio", provinceId: "2206" },
{ id: "220605", name: "Soritor", provinceId: "2206" },
{ id: "220606", name: "Yantalo", provinceId: "2206" },
// San Martín - Picota (2207)
{ id: "220701", name: "Picota", provinceId: "2207" },
{ id: "220702", name: "Buenos Aires", provinceId: "2207" },
{ id: "220703", name: "Caspisapa", provinceId: "2207" },
{ id: "220704", name: "Pilluana", provinceId: "2207" },
{ id: "220705", name: "Pucacaca", provinceId: "2207" },
{ id: "220706", name: "San Cristóbal", provinceId: "2207" },
{ id: "220707", name: "San Hilarión", provinceId: "2207" },
{ id: "220708", name: "Shamboyacu", provinceId: "2207" },
{ id: "220709", name: "Tingo de Ponasa", provinceId: "2207" },
{ id: "220710", name: "Tres Unidos", provinceId: "2207" },
// San Martín - Rioja (2208)
{ id: "220801", name: "Rioja", provinceId: "2208" },
{ id: "220802", name: "Awajun", provinceId: "2208" },
{ id: "220803", name: "Elías Soplín Vargas", provinceId: "2208" },
{ id: "220804", name: "Nueva Cajamarca", provinceId: "2208" },
{ id: "220805", name: "Pardo Miguel", provinceId: "2208" },
{ id: "220806", name: "Posic", provinceId: "2208" },
{ id: "220807", name: "San Fernando", provinceId: "2208" },
{ id: "220808", name: "Yorongos", provinceId: "2208" },
{ id: "220809", name: "Yuracyacu", provinceId: "2208" },
// San Martín - San Martín (2209)
{ id: "220901", name: "Tarapoto", provinceId: "2209" },
{ id: "220902", name: "Alberto Leveau", provinceId: "2209" },
{ id: "220903", name: "Cacatachi", provinceId: "2209" },
{ id: "220904", name: "Chazuta", provinceId: "2209" },
{ id: "220905", name: "Chipurana", provinceId: "2209" },
{ id: "220906", name: "El Porvenir", provinceId: "2209" },
{ id: "220907", name: "Huimbayoc", provinceId: "2209" },
{ id: "220908", name: "Juan Guerra", provinceId: "2209" },
{ id: "220909", name: "La Banda de Shilcayo", provinceId: "2209" },
{ id: "220910", name: "Morales", provinceId: "2209" },
{ id: "220911", name: "Papaplaya", provinceId: "2209" },
{ id: "220912", name: "San Antonio", provinceId: "2209" },
{ id: "220913", name: "Sauce", provinceId: "2209" },
{ id: "220914", name: "Shapaja", provinceId: "2209" },
// San Martín - Tocache (2210)
{ id: "221001", name: "Tocache", provinceId: "2210" },
{ id: "221002", name: "Nuevo Progreso", provinceId: "2210" },
{ id: "221003", name: "Polvora", provinceId: "2210" },
{ id: "221004", name: "Shunte", provinceId: "2210" },
{ id: "221005", name: "Uchiza", provinceId: "2210" },
{ id: "221006", name: "Santa Lucía", provinceId: "2210" },
// Tacna - Tacna (2301)
{ id: "230101", name: "Tacna", provinceId: "2301" },
{ id: "230102", name: "Alto de la Alianza", provinceId: "2301" },
{ id: "230103", name: "Calana", provinceId: "2301" },
{ id: "230104", name: "Ciudad Nueva", provinceId: "2301" },
{ id: "230105", name: "Inclan", provinceId: "2301" },
{ id: "230106", name: "Pachia", provinceId: "2301" },
{ id: "230107", name: "Palca", provinceId: "2301" },
{ id: "230108", name: "Pocollay", provinceId: "2301" },
{ id: "230109", name: "Sama", provinceId: "2301" },
{ id: "230110", name: "Coronel Gregorio Albarracín Lanchipa", provinceId: "2301" },
{ id: "230111", name: "La Yarada los Palos", provinceId: "2301" },
// Tacna - Candarave (2302)
{ id: "230201", name: "Candarave", provinceId: "2302" },
{ id: "230202", name: "Cairani", provinceId: "2302" },
{ id: "230203", name: "Camilaca", provinceId: "2302" },
{ id: "230204", name: "Curibaya", provinceId: "2302" },
{ id: "230205", name: "Huanuara", provinceId: "2302" },
{ id: "230206", name: "Quilahuani", provinceId: "2302" },
// Tacna - Jorge Basadre (2303)
{ id: "230301", name: "Locumba", provinceId: "2303" },
{ id: "230302", name: "Ilabaya", provinceId: "2303" },
{ id: "230303", name: "Ite", provinceId: "2303" },
// Tacna - Tarata (2304)
{ id: "230401", name: "Tarata", provinceId: "2304" },
{ id: "230402", name: "Héroes Albarracín", provinceId: "2304" },
{ id: "230403", name: "Estique", provinceId: "2304" },
{ id: "230404", name: "Estique-Pampa", provinceId: "2304" },
{ id: "230405", name: "Sitajara", provinceId: "2304" },
{ id: "230406", name: "Susapaya", provinceId: "2304" },
{ id: "230407", name: "Tarucachi", provinceId: "2304" },
{ id: "230408", name: "Ticaco", provinceId: "2304" },
// Tumbes - Tumbes (2401)
{ id: "240101", name: "Tumbes", provinceId: "2401" },
{ id: "240102", name: "Corrales", provinceId: "2401" },
{ id: "240103", name: "La Cruz", provinceId: "2401" },
{ id: "240104", name: "Pampas de Hospital", provinceId: "2401" },
{ id: "240105", name: "San Jacinto", provinceId: "2401" },
{ id: "240106", name: "San Juan de la Virgen", provinceId: "2401" },
// Tumbes - Zarumilla (2402)
{ id: "240201", name: "Zarumilla", provinceId: "2402" },
{ id: "240202", name: "Aguas Verdes", provinceId: "2402" },
{ id: "240203", name: "Matapalo", provinceId: "2402" },
{ id: "240204", name: "Papayal", provinceId: "2402" },
// Tumbes - Contralmirante Villar (2403)
{ id: "240301", name: "Zorritos", provinceId: "2403" },
{ id: "240302", name: "Casitas", provinceId: "2403" },
{ id: "240303", name: "Canoas de Punta Sal", provinceId: "2403" },
// Ucayali - Coronel Portillo (2501)
{ id: "250101", name: "Calleria", provinceId: "2501" },
{ id: "250102", name: "Campoverde", provinceId: "2501" },
{ id: "250103", name: "Iparia", provinceId: "2501" },
{ id: "250104", name: "Masisea", provinceId: "2501" },
{ id: "250105", name: "Yarinacocha", provinceId: "2501" },
{ id: "250106", name: "Nueva Requena", provinceId: "2501" },
{ id: "250107", name: "Manantay", provinceId: "2501" },
// Ucayali - Atalaya (2502)
{ id: "250201", name: "Raymondi", provinceId: "2502" },
{ id: "250202", name: "Sepahua", provinceId: "2502" },
{ id: "250203", name: "Tahuania", provinceId: "2502" },
{ id: "250204", name: "Yurua", provinceId: "2502" },
// Ucayali - Padre Abad (2503)
{ id: "250301", name: "Padre Abad", provinceId: "2503" },
{ id: "250302", name: "Irazola", provinceId: "2503" },
{ id: "250303", name: "Curimana", provinceId: "2503" },
{ id: "250304", name: "Neshuya", provinceId: "2503" },
{ id: "250305", name: "Alexander von Humboldt", provinceId: "2503" },
// Ucayali - Purús (2504)
{ id: "250401", name: "Purús", provinceId: "2504" },
];

// Tipos de métodos de pago
type PaymentMethod = 'tarjeta' | 'bcp' | 'interbank' | 'yape'

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const { items, getTotalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const { addOrder } = useStore()

  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    fullName: "",
    dni: "",
    email: "",
    phone: "",
    region: "",
    province: "",
    district: "",
    addressDetails: "",
  })
  const [provinces, setProvinces] = useState<Province[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [, setIsConfirmed] = useState(false)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [stripePaymentId, setStripePaymentId] = useState("")
  
  // Datos de tarjeta general
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvc: ""
  })
  
  // Datos específicos para BCP
  const [bcpDetails, setBcpDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvc: ""
  })
  
  // Datos específicos para Interbank
  const [interbankDetails, setInterbankDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvc: ""
  })
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('tarjeta')
  const [finalTotal, setFinalTotal] = useState(0)
  const [finalSubtotal, setFinalSubtotal] = useState(0)
  const [finalShipping, setFinalShipping] = useState(0)
  const [finalItems, setFinalItems] = useState<any[]>([])
  const formRef = useRef<HTMLDivElement>(null)

  // Calcular totales
  const subtotal = getTotalPrice()
  const shipping = items.length > 0 ? 15.0 : 0
  const total = subtotal + shipping

  const handleClose = () => {
    if (paymentSuccess) {
      setFormData({
        fullName: "",
        dni: "",
        email: "",
        phone: "",
        region: "",
        province: "",
        district: "",
        addressDetails: "",
      })
      setCardDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setBcpDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setInterbankDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setSelectedPaymentMethod('tarjeta')
      setCurrentStep(1)
      setCompletedSteps([])
      setIsConfirmed(false)
      setIsProcessing(false)
      setPaymentSuccess(false)
      setStripePaymentId("")
      setFinalTotal(0)
      setFinalSubtotal(0)
      setFinalShipping(0)
      setFinalItems([])
      onClose()
    } else {
      setFormData({
        fullName: "",
        dni: "",
        email: "",
        phone: "",
        region: "",
        province: "",
        district: "",
        addressDetails: "",
      })
      setCardDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setBcpDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setInterbankDetails({
        cardNumber: "",
        expiryDate: "",
        cvc: ""
      })
      setSelectedPaymentMethod('tarjeta')
      setCurrentStep(1)
      setCompletedSteps([])
      setIsConfirmed(false)
      setIsProcessing(false)
      setFinalTotal(0)
      setFinalSubtotal(0)
      setFinalShipping(0)
      setFinalItems([])
      onClose()
    }
  }

  useEffect(() => {
    if (formData.region) {
      setProvinces(PROVINCES.filter((p) => p.regionId === formData.region))
      setFormData((prev) => ({ ...prev, province: "", district: "" }))
      setDistricts([])
    }
  }, [formData.region])

  useEffect(() => {
    if (formData.province) {
      setDistricts(DISTRICTS.filter((d) => d.provinceId === formData.province))
      setFormData((prev) => ({ ...prev, district: "" }))
    }
  }, [formData.province])

  if (!isOpen) return null

  const steps = [
    { number: 1, title: "Información" },
    { number: 2, title: "Ubicación" },
    { number: 3, title: "Pago" },
    { number: 4, title: "Confirmación" },
  ]

  const validateStep1 = () => {
    const phoneRegex = /^[0-9]{9}$/
    const dniRegex = /^\d{8}$/

    if (!dniRegex.test(formData.dni)) {
      alert("El DNI debe contener exactamente 8 dígitos numéricos.")
      return false
    }
    if (!phoneRegex.test(formData.phone)) {
      alert("El Teléfono debe contener exactamente 9 dígitos.")
      return false
    }
    return true
  }

  const validateCardDetails = () => {
    const cardNumberRegex = /^\d{16}$/
    const expiryDateRegex = /^(0[1-9]|1[0-2])\/\d{2}$/
    const cvcRegex = /^\d{3,4}$/

    let currentDetails: any
    let methodName: string

    switch (selectedPaymentMethod) {
      case 'tarjeta':
        currentDetails = cardDetails
        methodName = 'Tarjeta'
        break
      case 'bcp':
        currentDetails = bcpDetails
        methodName = 'BCP'
        break
      case 'interbank':
        // No permitir Interbank
        alert("Interbank no está disponible temporalmente. Por favor seleccione otro método de pago.")
        return false
      default:
        return true
    }

    // Validar que la tarjeta empiece con 4 para Tarjeta y BCP
    if (selectedPaymentMethod === 'tarjeta' || selectedPaymentMethod === 'bcp') {
      const cleanCardNumber = currentDetails.cardNumber.replace(/\s/g, '')
      if (!cleanCardNumber.startsWith('4')) {
        alert("Tarjeta no encontrada o autorizada.")
        return false
      }
    }

    if (!currentDetails.cardNumber.replace(/\s/g, '').match(cardNumberRegex)) {
      alert(`Por favor ingrese un número de tarjeta ${methodName} válido (16 dígitos)`)
      return false
    }
    if (!currentDetails.expiryDate.match(expiryDateRegex)) {
      alert(`Por favor ingrese una fecha de vencimiento válida (MM/AA) para ${methodName}`)
      return false
    }
    if (!currentDetails.cvc.match(cvcRegex)) {
      alert(`Por favor ingrese un CVC válido (3 o 4 dígitos) para ${methodName}`)
      return false
    }

    return true
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleCardInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target

    // Formateo automático para número de tarjeta
    if (name === "cardNumber") {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
      if (value.length > 19) value = value.slice(0, 19)
    }
    // Formateo automático para fecha de vencimiento
    else if (name === "expiryDate") {
      value = value.replace(/\D/g, '')
      if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4)
      }
      if (value.length > 5) value = value.slice(0, 5)
    }
    // Solo números para CVC
    else if (name === "cvc") {
      value = value.replace(/\D/g, '')
      if (value.length > 4) value = value.slice(0, 4)
    }

    // Actualizar el estado correspondiente según el método de pago
    switch (selectedPaymentMethod) {
      case 'tarjeta':
        setCardDetails(prev => ({
          ...prev,
          [name]: value
        }))
        break
      case 'bcp':
        setBcpDetails(prev => ({
          ...prev,
          [name]: value
        }))
        break
      case 'interbank':
        setInterbankDetails(prev => ({
          ...prev,
          [name]: value
        }))
        break
    }
  }

  const handleContinue = () => {
    if (currentStep === 1) {
      if (!validateStep1()) return
    }
    if (currentStep === 2 && (!formData.region || !formData.province || !formData.district)) {
      alert("Por favor, completa todos los campos requeridos en Ubicación.")
      return
    }
    if (currentStep < 4) {
      setCompletedSteps((prev) => [...prev, currentStep])
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setCompletedSteps((prev) => prev.filter(step => step !== currentStep - 1))
    }
  }

  const handleMongoPayment = async () => {
    if (!user) {
      alert("Debes iniciar sesión para confirmar el pedido")
      return
    }

    if (items.length === 0) {
      alert("No hay productos en el carrito")
      return
    }

    // Validar que Interbank no esté seleccionado
    if (selectedPaymentMethod === 'interbank') {
      alert("Interbank no está disponible temporalmente. Por favor seleccione otro método de pago.")
      return
    }

    // Validar detalles según el método de pago seleccionado
    if (['tarjeta', 'bcp', 'interbank'].includes(selectedPaymentMethod) && !validateCardDetails()) {
      return
    }

    setIsProcessing(true)
    setCurrentStep(4)

    try {
      console.log("💳 Procesando pago en API de Render...")
      console.log("💰 Monto total:", total, "PEN")
      console.log("🔧 Método de pago:", selectedPaymentMethod)
      
      // Obtener detalles según el método de pago
      let detallesPago = {}
      let ultimos4Digitos = ""
      let numeroTarjetaCompleto = "" // ← NUEVO: Para enviar número completo

      switch (selectedPaymentMethod) {
        case 'tarjeta':
          ultimos4Digitos = cardDetails.cardNumber.slice(-4)
          numeroTarjetaCompleto = cardDetails.cardNumber.replace(/\s/g, '') // ← NUEVO
          detallesPago = {
            ultimos4Digitos: ultimos4Digitos,
            tipo: "credito"
          }
          break
        case 'bcp':
          ultimos4Digitos = bcpDetails.cardNumber.slice(-4)
          numeroTarjetaCompleto = bcpDetails.cardNumber.replace(/\s/g, '') // ← NUEVO
          detallesPago = {
            ultimos4Digitos: ultimos4Digitos,
            tipo: "credito",
            banco: "BCP"
          }
          break
        case 'interbank':
          ultimos4Digitos = interbankDetails.cardNumber.slice(-4)
          numeroTarjetaCompleto = interbankDetails.cardNumber.replace(/\s/g, '') // ← NUEVO
          detallesPago = {
            ultimos4Digitos: ultimos4Digitos,
            tipo: "credito",
            banco: "Interbank"
          }
          break
        default:
          detallesPago = {
            ultimos4Digitos: "",
            tipo: selectedPaymentMethod
          }
      }

      // Preparar datos para el pago - ACTUALIZADO
      const pagoData = {
        monto: total,
        metodoPago: selectedPaymentMethod,
        informacionEnvio: {
          nombreCompleto: user.name || "Cliente",
          email: user.email,
          telefono: formData.phone,
          direccion: fullAddress,
          dni: formData.dni
        },
        productos: items.map(item => ({
          productoId: item.id,
          nombre: item.name,
          precio: item.price,
          cantidad: item.quantity,
          imagen: item.image
        })),
        detallesTarjeta: detallesPago,
        numeroTarjeta: numeroTarjetaCompleto // ← NUEVO: Enviar número completo sin espacios
      }

      // Llamar al endpoint de Render
      const response = await fetch("https://api-web-egdy.onrender.com/api/pagos/procesar-pago", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify(pagoData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.mensaje || "Error al procesar el pago")
      }

      // Guardar información para el comprobante
      setFinalTotal(total)
      setFinalSubtotal(subtotal)
      setFinalShipping(shipping)
      setFinalItems([...items])
      setStripePaymentId(result.pago.ordenId)
      
      // Crear orden local
      const order = {
        customer: {
          name: user.name || "Cliente",
          email: user.email,
          phone: formData.phone,
          address: fullAddress,
          dni: formData.dni,
        },
        items: items.map((item) => ({
          product: item,
          quantity: item.quantity,
        })),
        total: total,
        status: "confirmed" as const,
        paymentMethod: selectedPaymentMethod as const,
        ordenId: result.pago.ordenId,
        cardLast4: ultimos4Digitos
      }

      addOrder(order)
      setIsConfirmed(true)
      setPaymentSuccess(true)
      setCompletedSteps([1, 2, 3, 4])
      clearCart()
      
      console.log("🎉 ¡Pago exitoso!")
      console.log("📋 ID de Orden:", result.pago.ordenId)
      console.log("💳 Método de pago:", selectedPaymentMethod)
      console.log("💰 Monto pagado:", total, "PEN")
      
    } catch (error) {
      console.error("❌ Error en el pago:", error)
      alert("Error al procesar el pago. Intenta nuevamente.")
      setCurrentStep(3)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDownloadReceipt = () => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    let y = 20

    // Logo y título
    doc.setFont("helvetica", "bold")
    doc.setFontSize(20)
    doc.setTextColor(220, 53, 69)
    doc.text("SR. ROBOT", pageWidth / 2, y, { align: "center" })
    y += 12

    doc.setFontSize(16)
    doc.setTextColor(0, 0, 0)
    doc.text("COMPROBANTE DE PAGO", pageWidth / 2, y, { align: "center" })
    y += 15

    // Información de pago
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    doc.text(`ID de Transacción: ${stripePaymentId}`, 20, y)
    y += 6
    doc.text(`Fecha: ${new Date().toLocaleString('es-PE')}`, 20, y)
    y += 10

    // Separador
    doc.setLineWidth(0.5)
    doc.line(20, y, pageWidth - 20, y)
    y += 12

    // Información del cliente
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text("INFORMACIÓN DEL CLIENTE", 20, y)
    y += 8

    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(`Nombre: ${user?.name || "Cliente"}`, 20, y)
    y += 6
    doc.text(`DNI: ${formData.dni}`, 20, y)
    y += 6
    doc.text(`Email: ${user?.email}`, 20, y)
    y += 6
    doc.text(`Teléfono: ${formData.phone}`, 20, y)
    y += 6
    doc.text(`Dirección: ${fullAddress}`, 20, y, { maxWidth: pageWidth - 40 })
    y += 12

    // Información del pago
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("DETALLES DEL PAGO", 20, y)
    y += 8

    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.text(`Método de Pago: ${getPaymentMethodDisplayName(selectedPaymentMethod)}`, 20, y)
    y += 6
    doc.text(`ID de Pago: ${stripePaymentId}`, 20, y)
    y += 6
    
    // Mostrar información específica según el método de pago
    if (selectedPaymentMethod === 'tarjeta') {
      doc.text(`Tarjeta: **** **** **** ${cardDetails.cardNumber.slice(-4)}`, 20, y)
    } else if (selectedPaymentMethod === 'bcp') {
      doc.text(`Tarjeta BCP: **** **** **** ${bcpDetails.cardNumber.slice(-4)}`, 20, y)
    } else if (selectedPaymentMethod === 'interbank') {
      doc.text(`Tarjeta Interbank: **** **** **** ${interbankDetails.cardNumber.slice(-4)}`, 20, y)
    }
    
    y += 12

    // Productos
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text("PRODUCTOS COMPRADOS", 20, y)
    y += 10

    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    
    // Encabezados de tabla
    doc.setFillColor(240, 240, 240)
    doc.rect(20, y, pageWidth - 40, 8, 'F')
    doc.setFont("helvetica", "bold")
    doc.setFontSize(9)
    doc.text("Producto", 22, y + 6)
    doc.text("Cant.", 120, y + 6)
    doc.text("P. Unit.", 140, y + 6)
    doc.text("Subtotal", 170, y + 6)
    y += 12

    doc.setFont("helvetica", "normal")
    finalItems.forEach((item, index) => {
      if (y > 250) {
        doc.addPage()
        y = 20
      }
      
      const productName = `${index + 1}. ${item.name}`
      // Producto (con salto de línea si es muy largo)
      const productLines = doc.splitTextToSize(productName, 70)
      doc.text(productLines, 22, y)
      
      // Obtener la altura del texto del producto para alinear las demás columnas
      const productHeight = productLines.length * 4
      
      doc.text(`${item.quantity}`, 120, y)
      doc.text(`S/ ${item.price.toFixed(2)}`, 140, y)
      doc.text(`S/ ${(item.price * item.quantity).toFixed(2)}`, 170, y)
      
      y += Math.max(8, productHeight)
    })

    // Totales
    y += 8
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.text(`Subtotal: S/ ${finalSubtotal.toFixed(2)}`, 140, y)
    y += 8
    doc.text(`Costo de Envío: S/ ${finalShipping.toFixed(2)}`, 140, y)
    y += 8
    doc.setFontSize(12)
    doc.setTextColor(220, 53, 69)
    doc.text(`TOTAL PAGADO: S/ ${finalTotal.toFixed(2)} PEN`, 140, y)
    y += 15

    // Método de pago destacado
    doc.setFontSize(10)
    doc.setTextColor(0, 0, 0)
    doc.setFont("helvetica", "bold")
    doc.text("MÉTODO DE PAGO:", 20, y)
    y += 7
    doc.setFont("helvetica", "normal")
    doc.text(`💳 ${getPaymentMethodDisplayName(selectedPaymentMethod)}`, 20, y)
    y += 6
    doc.text(`💰 Monto Procesado: S/ ${finalTotal.toFixed(2)} PEN`, 20, y)
    y += 12

    // Separador final
    doc.setLineWidth(0.3)
    doc.line(20, y, pageWidth - 20, y)
    y += 10

    // Mensaje de agradecimiento
    doc.setFont("helvetica", "italic")
    doc.setFontSize(9)
    doc.setTextColor(100, 100, 100)
    doc.text("¡Gracias por tu compra en Sr. Robot!", pageWidth / 2, y, { align: "center" })
    y += 5
    doc.text("Tecnología de vanguardia para ti", pageWidth / 2, y, { align: "center" })
    y += 10

    // Pie de página
    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text("Este comprobante es generado automáticamente y no requiere firma.", pageWidth / 2, y, { align: "center" })
    y += 4
    doc.text("Para consultas o soporte, contacta a nuestro servicio al cliente.", pageWidth / 2, y, { align: "center" })

    // Guardar PDF
    doc.save(`comprobante_sr_robot_${formData.dni}_${Date.now()}.pdf`)
  }

  const handleContinueShopping = () => {
    setFormData({
      fullName: "",
      dni: "",
      email: "",
      phone: "",
      region: "",
      province: "",
      district: "",
      addressDetails: "",
    })
    setCardDetails({
      cardNumber: "",
      expiryDate: "",
      cvc: ""
    })
    setBcpDetails({
      cardNumber: "",
      expiryDate: "",
      cvc: ""
    })
    setInterbankDetails({
      cardNumber: "",
      expiryDate: "",
      cvc: ""
    })
    setSelectedPaymentMethod('tarjeta')
    setCurrentStep(1)
    setCompletedSteps([])
    setIsConfirmed(false)
    setIsProcessing(false)
    setPaymentSuccess(false)
    setStripePaymentId("")
    setFinalTotal(0)
    setFinalSubtotal(0)
    setFinalShipping(0)
    setFinalItems([])
    onClose()
  }

  const fullAddress = `${formData.district}, ${formData.province}, ${formData.region}${formData.addressDetails ? ` - ${formData.addressDetails}` : ""}`

  // Función para obtener nombre display del método de pago
  const getPaymentMethodDisplayName = (method: PaymentMethod): string => {
    switch (method) {
      case 'tarjeta': return 'Tarjeta de Crédito/Débito'
      case 'bcp': return 'Banco de Crédito del Perú (BCP)'
      case 'interbank': return 'Interbank'
      case 'yape': return 'Yape'
      default: return 'Tarjeta'
    }
  }

  // Función para obtener icono del método de pago
  const getPaymentMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'tarjeta': return <CreditCard className="w-5 h-5" />
      case 'bcp': return <Building className="w-5 h-5" />
      case 'interbank': return <Building className="w-5 h-5" />
      case 'yape': return <Smartphone className="w-5 h-5" />
      default: return <CreditCard className="w-5 h-5" />
    }
  }

  // Función para obtener color del método de pago
  const getPaymentMethodColor = (method: PaymentMethod): string => {
    switch (method) {
      case 'tarjeta': return 'from-blue-500 to-purple-600'
      case 'bcp': return 'from-red-500 to-red-600'
      case 'interbank': return 'from-green-500 to-green-600'
      case 'yape': return 'from-purple-500 to-purple-600'
      default: return 'from-blue-500 to-purple-600'
    }
  }

  // Función para obtener los detalles actuales según el método de pago
  const getCurrentDetails = () => {
    switch (selectedPaymentMethod) {
      case 'tarjeta': return cardDetails
      case 'bcp': return bcpDetails
      case 'interbank': return interbankDetails
      default: return cardDetails
    }
  }

  // Renderizar campos específicos para cada método de pago
  const renderPaymentFields = () => {
    const currentDetails = getCurrentDetails()

    switch (selectedPaymentMethod) {
      case 'tarjeta':
        return (
          <div className="space-y-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
            <h5 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-500" />
              Información de Tarjeta
            </h5>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Número de Tarjeta *
              </label>
              <input
                type="text"
                name="cardNumber"
                value={currentDetails.cardNumber}
                onChange={handleCardInputChange}
                placeholder="*5*6 **** 8*** **40"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
              />
              <p className="text-xs text-gray-500 mt-1">Solo se aceptan tarjetas que empiezan con el número 4</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha de Vencimiento *
                </label>
                <input
                  type="text"
                  name="expiryDate"
                  value={currentDetails.expiryDate}
                  onChange={handleCardInputChange}
                  placeholder="MM/AA"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CVC *
                </label>
                <input
                  type="text"
                  name="cvc"
                  value={currentDetails.cvc}
                  onChange={handleCardInputChange}
                  placeholder="123"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                />
              </div>
            </div>
          </div>
        )

      case 'bcp':
        return (
          <div className="space-y-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
            <h5 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Building className="w-5 h-5 text-red-500" />
              Información de Tarjeta BCP
            </h5>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Número de Tarjeta BCP *
              </label>
              <input
                type="text"
                name="cardNumber"
                value={currentDetails.cardNumber}
                onChange={handleCardInputChange}
                placeholder="*05* *7*7 *9** **75"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
              />
              <p className="text-xs text-gray-500 mt-1">Solo se aceptan tarjetas BCP que empiezan con el número 4</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fecha de Vencimiento *
                </label>
                <input
                  type="text"
                  name="expiryDate"
                  value={currentDetails.expiryDate}
                  onChange={handleCardInputChange}
                  placeholder="MM/AA"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  CVC *
                </label>
                <input
                  type="text"
                  name="cvc"
                  value={currentDetails.cvc}
                  onChange={handleCardInputChange}
                  placeholder="123"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                />
              </div>
            </div>
          </div>
        )

      case 'interbank':
        return (
          <div className="space-y-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 opacity-60">
            <h5 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Building className="w-5 h-5 text-green-500" />
              Información de Tarjeta Interbank
            </h5>
            
            <div className="text-center py-8">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <p className="text-yellow-700 dark:text-yellow-400 font-semibold">
                  ⚠️ Interbank no disponible
                </p>
                <p className="text-yellow-600 dark:text-yellow-500 text-sm mt-2">
                  Este método de pago no está disponible temporalmente.
                  Por favor seleccione otra opción de pago.
                </p>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-6xl bg-gradient-to-b from-white to-green-50 dark:from-gray-900 dark:to-green-900/20 rounded-3xl shadow-xl overflow-hidden flex flex-col font-sans max-h-[95vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-white dark:from-gray-800 dark:to-gray-900">
          <div className="flex items-center gap-3">
            <Lock className="h-6 w-6 text-green-500" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {paymentSuccess ? "¡Pago Exitoso! 🎉" : "Checkout Seguro"}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
          >
            <X className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        {!paymentSuccess ? (
          <>
            {/* Steps Indicator */}
            <div className="flex items-center justify-center gap-4 p-6 bg-gray-50 dark:bg-gray-800">
              {steps.map((step, index) => (
                <React.Fragment key={step.number}>
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                        completedSteps.includes(step.number)
                          ? "bg-green-500 text-white shadow-lg"
                          : step.number === currentStep
                          ? "bg-blue-500 text-white shadow-lg"
                          : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {completedSteps.includes(step.number) ? (
                        <Check className="h-6 w-6" />
                      ) : (
                        step.number
                      )}
                    </div>
                    <span className={`text-sm font-medium ${
                      step.number === currentStep || completedSteps.includes(step.number)
                        ? "text-gray-900 dark:text-white"
                        : "text-gray-500 dark:text-gray-400"
                    }`}>
                      {step.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 h-1 transition-all duration-300 ${
                        completedSteps.includes(step.number) 
                          ? "bg-green-500" 
                          : step.number < currentStep
                          ? "bg-blue-300"
                          : "bg-gray-200 dark:bg-gray-700"
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="flex flex-1 overflow-hidden">
              <div ref={formRef} className="flex-1 p-6 overflow-y-auto">
                {currentStep === 1 && (
                  <div className="space-y-6 max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Información de Contacto</h3>
                      <p className="text-gray-600 dark:text-gray-400">Completa tus datos para el envío</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">DNI *</label>
                        <input
                          type="text"
                          name="dni"
                          value={formData.dni}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                          placeholder="12345678"
                          maxLength={8}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Teléfono *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                          placeholder="987654321"
                          maxLength={9}
                        />
                      </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-2">
                        <Check className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                          Información del usuario
                        </span>
                      </div>
                      <p className="text-xs text-blue-600 dark:text-blue-400">
                        Nombre: <strong>{user?.name || "Cliente"}</strong> | Email: <strong>{user?.email}</strong>
                      </p>
                    </div>
                    
                    <div className="flex gap-4 pt-4">
                      <button
                        onClick={handleClose}
                        className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleContinue}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Continuar a Ubicación
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-6 max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Ubicación de Envío</h3>
                      <p className="text-gray-600 dark:text-gray-400">Donde entregaremos tu pedido</p>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Región *</label>
                          <select
                            name="region"
                            value={formData.region}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                          >
                            <option value="">Seleccionar región</option>
                            {REGIONS.map((reg) => (
                              <option key={reg.id} value={reg.id}>
                                {reg.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Provincia *
                          </label>
                          <select
                            name="province"
                            value={formData.province}
                            onChange={handleInputChange}
                            disabled={!formData.region}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-700 transition-colors duration-200"
                          >
                            <option value="">Seleccionar provincia</option>
                            {provinces.map((prov) => (
                              <option key={prov.id} value={prov.id}>
                                {prov.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Distrito *
                          </label>
                          <select
                            name="district"
                            value={formData.district}
                            onChange={handleInputChange}
                            disabled={!formData.province}
                            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-700 transition-colors duration-200"
                          >
                            <option value="">Seleccionar distrito</option>
                            {districts.map((dist) => (
                              <option key={dist.id} value={dist.name}>
                                {dist.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Dirección detallada (opcional)
                        </label>
                        <textarea
                          name="addressDetails"
                          value={formData.addressDetails}
                          onChange={handleInputChange}
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-colors duration-200"
                          placeholder="Calle, número, urbanización, referencia, etc."
                        />
                      </div>
                      
                      {fullAddress && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            <strong>📍 Dirección completa:</strong> {fullAddress}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        onClick={handleBack}
                        className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Atrás
                      </button>
                      <button
                        onClick={handleContinue}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Continuar al Pago
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-6 max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Método de Pago</h3>
                      <p className="text-gray-600 dark:text-gray-400">Selecciona tu forma de pago preferida</p>
                    </div>

                    {/* Resumen de compra */}
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-lg">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-4 text-lg">Resumen de tu compra</h4>
                      <div className="space-y-3">
                        {items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                            <div className="flex-1">
                              <span className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</span>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Cantidad: {item.quantity}</p>
                            </div>
                            <span className="text-sm font-bold">S/ {(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="space-y-2 pt-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                            <span className="font-medium">S/ {subtotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Costo de envío:</span>
                            <span className="font-medium">S/ {shipping.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-600 pt-3">
                            <span>Total a pagar:</span>
                            <span className="text-green-600">S/ {total.toFixed(2)} PEN</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Información de envío */}
                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-lg">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-lg">Envío a:</h4>
                      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                        <p><strong>Nombre:</strong> {user?.name || "Cliente"}</p>
                        <p><strong>DNI:</strong> {formData.dni}</p>
                        <p><strong>Teléfono:</strong> {formData.phone}</p>
                        <p><strong>Dirección:</strong> {fullAddress}</p>
                      </div>
                    </div>

                    {/* Selección de método de pago */}
                    <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-2 border-purple-200 dark:border-purple-800 rounded-xl p-8 shadow-2xl">
                      <div className="text-center mb-6">
                        <div className="flex items-center justify-center gap-3 mb-4">
                          <CreditCard className="w-8 h-8 text-purple-600" />
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white">Método de Pago</h4>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">
                          Selecciona tu forma de pago preferida
                        </p>
                      </div>

                      {/* Monto destacado */}
                      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 text-center shadow-lg border border-purple-100 dark:border-purple-900">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Receipt className="w-6 h-6 text-green-600" />
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">TOTAL A PAGAR</span>
                        </div>
                        <p className="text-3xl font-bold text-green-600 mb-1">S/ {total.toFixed(2)}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">PEN - Soles Peruanos</p>
                      </div>

                      {/* Métodos de pago */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        {/* Tarjeta de Crédito/Débito */}
                        <div
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                            selectedPaymentMethod === 'tarjeta'
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                              : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300'
                          }`}
                          onClick={() => setSelectedPaymentMethod('tarjeta')}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white`}>
                              <CreditCard className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">Tarjeta</h5>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Crédito/Débito</p>
                            </div>
                            {selectedPaymentMethod === 'tarjeta' && (
                              <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* BCP */}
                        <div
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                            selectedPaymentMethod === 'bcp'
                              ? 'border-red-500 bg-red-50 dark:bg-red-900/20 shadow-md'
                              : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-red-300'
                          }`}
                          onClick={() => setSelectedPaymentMethod('bcp')}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 text-white`}>
                              <Building className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900 dark:text-white">BCP</h5>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Banco de Crédito</p>
                            </div>
                            {selectedPaymentMethod === 'bcp' && (
                              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interbank - No disponible */}
                        <div
                          className="p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-60"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
                              <Building className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-600 dark:text-gray-400">Interbank</h5>
                              <p className="text-xs text-gray-500 dark:text-gray-500">No disponible</p>
                            </div>
                            <div className="px-2 py-1 bg-gray-300 dark:bg-gray-600 rounded text-xs text-gray-600 dark:text-gray-400">
                              Próximamente
                            </div>
                          </div>
                        </div>

                        {/* Yape - No disponible */}
                        <div
                          className="p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 cursor-not-allowed opacity-60"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                              <Smartphone className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-600 dark:text-gray-400">Yape</h5>
                              <p className="text-xs text-gray-500 dark:text-gray-500">No disponible</p>
                            </div>
                            <div className="px-2 py-1 bg-gray-300 dark:bg-gray-600 rounded text-xs text-gray-600 dark:text-gray-400">
                              Próximamente
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Campos específicos para cada método de pago */}
                      {renderPaymentFields()}

                      <button
                        onClick={handleMongoPayment}
                        disabled={isProcessing || total === 0}
                        className={`w-full bg-gradient-to-r ${getPaymentMethodColor(selectedPaymentMethod)} hover:from-opacity-90 hover:to-opacity-90 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none text-lg`}
                      >
                        {isProcessing ? (
                          <>
                            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Procesando Pago...
                          </>
                        ) : (
                          <>
                            {getPaymentMethodIcon(selectedPaymentMethod)}
                            Pagar S/ {total.toFixed(2)} con {getPaymentMethodDisplayName(selectedPaymentMethod)}
                          </>
                        )}
                      </button>

                      <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                          <Shield className="w-4 h-4" />
                          <span>Pago 100% seguro | Protegido por encriptación</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <button
                        onClick={handleBack}
                        className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Atrás
                      </button>
                      <button
                        onClick={handleClose}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-3 rounded-lg transition-colors duration-200"
                      >
                        Cancelar Compra
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="space-y-6 max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {isProcessing ? "Procesando Pago..." : "Confirmando Pago"}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        {isProcessing ? "Estamos procesando tu pago..." : "Verificando el estado de tu pago..."}
                      </p>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg border border-blue-200 dark:border-blue-800">
                      <div className="text-center">
                        {isProcessing ? (
                          <>
                            <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                              Procesando tu pago de S/ {total.toFixed(2)}
                            </p>
                            <p className="text-gray-600 dark:text-gray-400">
                              Por favor espera, esto puede tomar unos segundos...
                            </p>
                          </>
                        ) : (
                          <>
                            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                              <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
                            </div>
                            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                              ¡Pago Confirmado!
                            </p>
                            <p className="text-gray-600 dark:text-gray-400">
                              Tu pago de S/ {total.toFixed(2)} ha sido procesado exitosamente.
                            </p>
                          </>
                        )}
                      </div>

                      {!isProcessing && (
                        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-sm text-blue-700 dark:text-blue-400 text-center">
                            <strong>ID de Transacción:</strong> {stripePaymentId}
                          </p>
                          <p className="text-sm text-blue-700 dark:text-blue-400 text-center mt-2">
                            <strong>Método:</strong> {getPaymentMethodDisplayName(selectedPaymentMethod)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar - Resumen del pedido */}
              <div className="w-96 bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 p-6 border-l border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Resumen del Pedido</h3>
                
                <div className="space-y-4 mb-6 max-h-80 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
                        className="w-14 h-14 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2">{item.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Cantidad: {item.quantity}</p>
                        <p className="text-sm font-bold text-green-600 mt-1">S/ {(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-3 border-t border-gray-200 dark:border-gray-600 pt-4">
                  <div className="flex justify-between text-base">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                    <span className="font-semibold">S/ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base">
                    <span className="text-gray-600 dark:text-gray-400">Envío:</span>
                    <span className="font-semibold">S/ {shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold border-t border-gray-200 dark:border-gray-600 pt-3">
                    <span>Total:</span>
                    <span className="text-green-600">S/ {total.toFixed(2)} PEN</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                      Pago 100% seguro
                    </span>
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Tu información de pago está protegida con encriptación bancaria de nivel enterprise.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* PANTALLA DE PAGO EXITOSO */
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-md w-full">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">¡Pago Exitoso! 🎉</h2>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg mb-4 border border-green-200 dark:border-green-800">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total pagado:</span>
                  <span className="text-xl font-bold text-green-600">S/ {finalTotal.toFixed(2)}</span>
                </div>
                
                <div className="grid grid-col-1 text-xs text-gray-600 dark:text-gray-400">
                  <p><strong className="text-gray-900 dark:text-white">Método:</strong> {getPaymentMethodDisplayName(selectedPaymentMethod)}</p>
                  <p><strong className="text-gray-900 dark:text-white">ID de Pago:</strong> {stripePaymentId}</p>
                  {selectedPaymentMethod === 'tarjeta' && (
                    <p><strong className="text-gray-900 dark:text-white">Tarjeta:</strong> **** **** **** {cardDetails.cardNumber.slice(-4)}</p>
                  )}
                  {selectedPaymentMethod === 'bcp' && (
                    <p><strong className="text-gray-900 dark:text-white">Tarjeta BCP:</strong> **** **** **** {bcpDetails.cardNumber.slice(-4)}</p>
                  )}
                  {selectedPaymentMethod === 'interbank' && (
                    <p><strong className="text-gray-900 dark:text-white">Tarjeta Interbank:</strong> **** **** **** {interbankDetails.cardNumber.slice(-4)}</p>
                  )}
                  <p><strong className="text-gray-900 dark:text-white">Cliente:</strong> {user?.name || "Cliente"}</p>
                  <p><strong className="text-gray-900 dark:text-white">DNI:</strong> {formData.dni}</p>
                  <p><strong className="text-gray-900 dark:text-white">Teléfono:</strong> {formData.phone}</p>
                  <p><strong className="text-gray-900 dark:text-white">Envío a:</strong> {fullAddress}</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                ✅ Tu pedido ha sido confirmado. Recibirás un correo con los detalles de tu compra.
              </p>

              <div className="grid grid-cols-1 gap-2 max-w-xs mx-auto">
                <button
                  onClick={handleDownloadReceipt}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
                >
                  <Download className="w-4 h-4" />
                  Descargar Comprobante
                </button>
                
                <button
                  onClick={handleContinueShopping}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Seguir Comprando
                </button>
              </div>

              <div className="mt-4 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="text-xs text-purple-700 dark:text-purple-400">
                  💡 <strong>Para ver el pago:</strong> Ve a tu historial de pedidos en tu cuenta.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}